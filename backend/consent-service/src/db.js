const mongoose = require('mongoose');

// ── Consent Schema ────────────────────────────────────────────────────────────
// Each document represents one consent record for a domain + category pair.
// The unique index on { domain, category } enforces "one record per domain per category".
const consentSchema = new mongoose.Schema(
  {
    domain: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: ['functional', 'analytics', 'marketing', 'social-media'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'opted-out', 'pending'],
      required: true,
      default: 'active',
    },
    requesterEmail: { type: String, default: null },
    expiresAt: { type: Date, default: null },
  },
  {
    timestamps: true, // auto-adds createdAt + updatedAt
  }
);

// Index for efficient lookups by domain (no unique constraint — multiple users per category allowed)
consentSchema.index({ domain: 1, category: 1 });

const Consent = mongoose.model('Consent', consentSchema);

// ── Connection Helper ─────────────────────────────────────────────────────────
async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log('[MongoDB] Connected to consent database');
}

module.exports = { Consent, connectDB };
