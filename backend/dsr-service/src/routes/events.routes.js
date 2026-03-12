const router = require('express').Router();
const { KafkaEventLog } = require('../db');

// ── GET /api/events ───────────────────────────────────────────────────────────
// Returns the last N Kafka events received by this service, newest first.
// Used by the Angular UI to show the live event feed panel on the DSR page.
// Query params:
//   ?limit=50  (default 50, max 200)
//   ?topic=consent.updated  (optional filter by topic)
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const filter = {};
    if (req.query.topic) filter.topic = req.query.topic;

    const events = await KafkaEventLog.find(filter)
      .sort({ receivedAt: -1 })
      .limit(limit)
      .lean();

    res.json(events);
  } catch (err) {
    console.error('[dsr-service] GET /api/events error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
