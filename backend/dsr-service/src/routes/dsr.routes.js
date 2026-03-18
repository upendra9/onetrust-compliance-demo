const router = require('express').Router();
const { Dsr } = require('../db');

// ── GET /api/dsrs?status= ─────────────────────────────────────────────────────
// List DSRs, optionally filtered by status.
// No Redis caching here — DSRs are written on every status change
// so cache invalidation would be complex. MongoDB reads are fast enough.
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }
    const dsrs = await Dsr.find(filter).sort({ createdAt: -1 }).lean();
    res.json(dsrs);
  } catch (err) {
    console.error('[dsr-service] GET /api/dsrs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── GET /api/dsrs/counts ──────────────────────────────────────────────────────
// Returns { open, overdue, total } — used by the Dashboard KPI cards.
router.get('/counts', async (req, res) => {
  try {
    const now = new Date();
    const [open, overdue, total] = await Promise.all([
      Dsr.countDocuments({ status: { $in: ['submitted', 'in-progress', 'awaiting-verification'] } }),
      Dsr.countDocuments({ status: { $nin: ['completed', 'rejected'] }, dueDate: { $lt: now } }),
      Dsr.countDocuments({}),
    ]);
    res.json({ open, overdue, total });
  } catch (err) {
    console.error('[dsr-service] GET /api/dsrs/counts error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── GET /api/dsrs/:id ─────────────────────────────────────────────────────────
// Fetch a single DSR by MongoDB _id.
router.get('/:id', async (req, res) => {
  try {
    const dsr = await Dsr.findById(req.params.id).lean();
    if (!dsr) return res.status(404).json({ error: 'DSR not found' });
    res.json(dsr);
  } catch (err) {
    console.error('[dsr-service] GET /api/dsrs/:id error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── POST /api/dsrs ────────────────────────────────────────────────────────────
// Submit a new Data Subject Request.
// dueDate defaults to 30 days from now if not provided (GDPR deadline).
router.post('/', async (req, res) => {
  try {
    const { type, requesterEmail, requesterName, notes, dueDate } = req.body;

    const dsr = await Dsr.create({
      type,
      requesterEmail,
      requesterName,
      notes: notes || '',
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    res.status(201).json({ success: true, data: dsr });
  } catch (err) {
    console.error('[dsr-service] POST /api/dsrs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── PATCH /api/dsrs/:id/status ────────────────────────────────────────────────
// Update the status of an existing DSR.
// Sets completedAt automatically when status becomes 'completed'.
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedTo } = req.body;

    const update = { status };
    if (assignedTo) update.assignedTo = assignedTo;
    if (status === 'completed') update.completedAt = new Date();

    const dsr = await Dsr.findByIdAndUpdate(id, update, { new: true });
    if (!dsr) return res.status(404).json({ error: 'DSR not found' });

    res.json({ success: true, data: dsr });
  } catch (err) {
    console.error('[dsr-service] PATCH /api/dsrs/:id/status error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
