const mongoose = require('mongoose');

// ── DSR Schema ────────────────────────────────────────────────────────────────
// Data Subject Requests — GDPR/CCPA privacy requests from individuals.
const dsrSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['access', 'deletion', 'rectification', 'portability', 'opt-out'],
      required: true,
    },
    status: {
      type: String,
      enum: ['submitted', 'in-progress', 'awaiting-verification', 'completed', 'rejected'],
      default: 'submitted',
    },
    requesterEmail: { type: String, required: true, index: true },
    requesterName: { type: String, required: true },
    dueDate: { type: Date, required: true },
    completedAt: { type: Date, default: null },
    notes: { type: String, default: '' },
    assignedTo: { type: String, default: 'Unassigned' },

    // Set automatically when dsr-service processes a consent.updated Kafka event
    // that links to this DSR (matching requesterEmail).
    linkedConsentId: { type: String, default: null },
  },
  {
    timestamps: true, // auto-adds createdAt + updatedAt
  }
);

// ── Processed Events Schema ───────────────────────────────────────────────────
// Idempotency log: before processing any Kafka event, dsr-service inserts its
// eventId here. If the insert fails with a duplicate key error (code 11000),
// the event was already processed — skip it.
//
// Why this matters for interviews:
//   Kafka guarantees "at-least-once" delivery — a message CAN be delivered
//   more than once (e.g. after a consumer restart). Without idempotency checks,
//   the same DSR could be linked to the same consent event twice.
const processedEventSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  processedAt: { type: Date, default: Date.now },
});

const Dsr = mongoose.model('Dsr', dsrSchema);
const ProcessedEvent = mongoose.model('ProcessedEvent', processedEventSchema);

async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log('[MongoDB] Connected to DSR database');
}

module.exports = { Dsr, ProcessedEvent, connectDB };
