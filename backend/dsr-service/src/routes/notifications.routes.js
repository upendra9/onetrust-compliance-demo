const router = require('express').Router();
const { Dsr, KafkaEventLog } = require('../db');

// ── GET /api/notifications ────────────────────────────────────────────────────
// Aggregates recent compliance activity into a unified notification list.
// Used by the Angular frontend to surface actionable alerts (new DSRs, overdue
// requests, consent-to-DSR links) and fire toast notifications in live mode.
//
// Query params:
//   ?since=<ISO>   default: last 24 hours
//   ?limit=<n>     default: 20, max: 100
//
// Response items: { id, type, severity, message, entityId, createdAt }
//   id       — stable dedup key (e.g. "new_dsr:<_id>") used by Angular to avoid
//              firing the same toast twice in a session
//   type     — "new_dsr" | "overdue_dsr" | "linked_event"
//   severity — "info" | "warning" | "success"  (maps to NotificationService methods)
router.get('/', async (req, res) => {
  try {
    const now   = new Date();
    const since = req.query.since
      ? new Date(req.query.since)
      : new Date(now - 24 * 60 * 60 * 1000); // default: last 24 hours
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);

    const items = [];

    // ── New DSRs created since `since` ────────────────────────────────────────
    const newDsrs = await Dsr.find({ createdAt: { $gte: since } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    for (const d of newDsrs) {
      items.push({
        id:        `new_dsr:${d._id}`,
        type:      'new_dsr',
        severity:  'info',
        message:   `New ${d.type} request from ${d.requesterEmail}`,
        entityId:  d._id.toString(),
        createdAt: d.createdAt,
      });
    }

    // ── Overdue open DSRs (dueDate past, non-terminal status) ─────────────────
    const overdueDsrs = await Dsr.find({
      status:  { $nin: ['completed', 'rejected'] },
      dueDate: { $lt: now },
    })
      .sort({ dueDate: 1 })
      .limit(limit)
      .lean();

    for (const d of overdueDsrs) {
      items.push({
        id:        `overdue_dsr:${d._id}`,
        type:      'overdue_dsr',
        severity:  'warning',
        message:   `Overdue ${d.type} request for ${d.requesterEmail}`,
        entityId:  d._id.toString(),
        createdAt: d.dueDate,
      });
    }

    // ── Kafka events that linked to a DSR, received since `since` ─────────────
    const linkedEvents = await KafkaEventLog.find({
      linkedDsrId: { $ne: null },
      receivedAt:  { $gte: since },
    })
      .sort({ receivedAt: -1 })
      .limit(limit)
      .lean();

    for (const e of linkedEvents) {
      items.push({
        id:        `linked_event:${e._id}`,
        type:      'linked_event',
        severity:  'success',
        message:   `Consent opted-out — linked to DSR ${e.linkedDsrId}`,
        entityId:  e._id.toString(),
        createdAt: e.receivedAt,
      });
    }

    // Sort all items newest-first and enforce limit
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(items.slice(0, limit));
  } catch (err) {
    console.error('[dsr-service] GET /api/notifications error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
