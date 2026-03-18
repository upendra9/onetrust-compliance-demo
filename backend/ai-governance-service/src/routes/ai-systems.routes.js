const router = require('express').Router();
const { AiSystem } = require('../db');

// ── GET /api/ai-systems ───────────────────────────────────────────────────────
// List all AI systems, newest registered first.
router.get('/', async (req, res) => {
  try {
    const systems = await AiSystem.find().sort({ registeredAt: -1 }).lean();
    // Map _id → id so the Angular frontend model doesn't need special handling
    res.json(systems.map(s => ({ ...s, id: s._id.toString() })));
  } catch (err) {
    console.error('[ai-governance-service] GET /api/ai-systems error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── GET /api/ai-systems/summary ───────────────────────────────────────────────
// Returns risk level counts and guardrail coverage for dashboard KPI cards.
// Defined BEFORE /:id routes to prevent "summary" being treated as an ID.
router.get('/summary', async (req, res) => {
  try {
    const systems = await AiSystem.find().lean();
    const total        = systems.length;
    const high         = systems.filter(s => s.riskLevel === 'high').length;
    const limited      = systems.filter(s => s.riskLevel === 'limited').length;
    const minimal      = systems.filter(s => s.riskLevel === 'minimal').length;
    const unacceptable = systems.filter(s => s.riskLevel === 'unacceptable').length;
    const withGuardrails = systems.filter(s => s.guardrailsEnabled).length;
    const guardrailCoverage = total ? Math.round((withGuardrails / total) * 100) : 0;

    res.json({ total, high, limited, minimal, unacceptable, guardrailCoverage });
  } catch (err) {
    console.error('[ai-governance-service] GET /api/ai-systems/summary error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── POST /api/ai-systems ──────────────────────────────────────────────────────
// Register a new AI system in the inventory.
router.post('/', async (req, res) => {
  try {
    const system = await AiSystem.create({
      ...req.body,
      registeredAt: new Date(),
    });
    res.status(201).json({ success: true, data: { ...system.toObject(), id: system._id.toString() } });
  } catch (err) {
    console.error('[ai-governance-service] POST /api/ai-systems error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── PATCH /api/ai-systems/:id/risk ───────────────────────────────────────────
// Update the risk level for an AI system and record assessment timestamp.
router.patch('/:id/risk', async (req, res) => {
  try {
    const { riskLevel } = req.body;
    const system = await AiSystem.findByIdAndUpdate(
      req.params.id,
      { riskLevel, lastAssessedAt: new Date() },
      { new: true }
    );
    if (!system) return res.status(404).json({ error: 'AI system not found' });
    res.json({ success: true, data: { ...system.toObject(), id: system._id.toString() } });
  } catch (err) {
    console.error('[ai-governance-service] PATCH /api/ai-systems/:id/risk error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── PATCH /api/ai-systems/:id/guardrails ─────────────────────────────────────
// Toggle guardrails on/off for an AI system.
router.patch('/:id/guardrails', async (req, res) => {
  try {
    const system = await AiSystem.findById(req.params.id);
    if (!system) return res.status(404).json({ error: 'AI system not found' });

    system.guardrailsEnabled = !system.guardrailsEnabled;
    await system.save();
    res.json({ success: true, data: { ...system.toObject(), id: system._id.toString() } });
  } catch (err) {
    console.error('[ai-governance-service] PATCH /api/ai-systems/:id/guardrails error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
