const router = require('express').Router();
const { Consent } = require('../db');
const redis = require('../redis');
const { publishEvent } = require('../kafka');

const DEFAULT_DOMAIN = 'onetrust.com';

// ── GET /api/consents?domain= ─────────────────────────────────────────────────
// Read-Through Cache pattern:
//   1. Check Redis → if hit, return immediately (fast path)
//   2. Cache miss → query MongoDB → store result in Redis → return
//
// The response includes { source: 'cache' | 'db' } so you can see in the
// browser Network tab whether Redis was hit.
router.get('/', async (req, res) => {
  try {
    const domain = req.query.domain || DEFAULT_DOMAIN;
    const cacheKey = redis.keys.list(domain);

    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({ source: 'cache', data: cached });
    }

    const data = await Consent.find({ domain }).lean();
    await redis.set(cacheKey, data, redis.TTL.LIST);

    res.json({ source: 'db', data });
  } catch (err) {
    console.error('[consent-service] GET /api/consents error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── GET /api/consents/count?domain= ──────────────────────────────────────────
// Returns { active, total } — used by the Angular Dashboard KPI cards.
// Short TTL (30s) because the Dashboard polls this frequently.
router.get('/count', async (req, res) => {
  try {
    const domain = req.query.domain || DEFAULT_DOMAIN;
    const cacheKey = redis.keys.count(domain);

    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({ source: 'cache', ...cached });
    }

    const [active, total] = await Promise.all([
      Consent.countDocuments({ domain, status: 'active' }),
      Consent.countDocuments({ domain }),
    ]);

    const payload = { active, total };
    await redis.set(cacheKey, payload, redis.TTL.COUNT);

    res.json({ source: 'db', ...payload });
  } catch (err) {
    console.error('[consent-service] GET /api/consents/count error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── POST /api/consents ────────────────────────────────────────────────────────
// Create a new consent record.
// Invalidates cache so the next GET reflects the new record.
router.post('/', async (req, res) => {
  try {
    const record = await Consent.create(req.body);

    // Invalidate both cache keys for this domain
    await redis.invalidate(
      redis.keys.list(record.domain),
      redis.keys.count(record.domain)
    );

    res.status(201).json({ success: true, data: record });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Consent record already exists for this domain+category' });
    }
    console.error('[consent-service] POST /api/consents error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── PUT /api/consents/:id ─────────────────────────────────────────────────────
// Update consent status.
// After saving:
//   1. Invalidate Redis cache (write-through invalidation)
//   2. Publish consent.updated event to Kafka
//
// This is the core event-driven step — the dsr-service will consume this event.
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, domain = DEFAULT_DOMAIN, previousStatus, requesterEmail } = req.body;

    const updateData = { status };
    if (requesterEmail) {
      updateData.requesterEmail = requesterEmail;
    }

    const record = await Consent.findByIdAndUpdate(
      id,
      updateData,
      { new: true } // return the updated document, not the original
    );

    if (!record) {
      return res.status(404).json({ error: 'Consent record not found' });
    }

    // 1. Invalidate Redis cache
    await redis.invalidate(
      redis.keys.list(domain),
      redis.keys.count(domain)
    );

    // 2. Publish to Kafka
    // eventId format: evt-{timestamp}-{recordId}  (unique, sortable)
    await publishEvent('consent.updated', {
      eventId: `evt-${Date.now()}-${id}`,
      eventType: 'consent.updated',
      timestamp: new Date().toISOString(),
      source: 'consent-service',
      payload: {
        consentId: record._id.toString(),
        domain: record.domain,
        category: record.category,
        status: record.status,
        requesterEmail: record.requesterEmail || null,
        previousStatus: previousStatus || null,
      },
    });

    res.json({ success: true, data: record });
  } catch (err) {
    console.error('[consent-service] PUT /api/consents/:id error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── DELETE /api/consents/:id ──────────────────────────────────────────────────
// Delete a consent record by ID. Invalidates Redis cache.
router.delete('/:id', async (req, res) => {
  try {
    const record = await Consent.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ error: 'Consent record not found' });
    await redis.invalidate(
      redis.keys.list(record.domain),
      redis.keys.count(record.domain)
    );
    res.json({ success: true, deleted: req.params.id });
  } catch (err) {
    console.error('[consent-service] DELETE /api/consents/:id error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
