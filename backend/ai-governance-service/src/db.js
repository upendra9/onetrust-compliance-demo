const mongoose = require('mongoose');

// ── AiSystem Schema ───────────────────────────────────────────────────────────
// Mirrors the TypeScript AiSystem interface in the Angular frontend.
// Stores the AI system inventory used for EU AI Act / NIST AI RMF compliance.
const aiSystemSchema = new mongoose.Schema(
  {
    name:             { type: String, required: true },
    vendor:           { type: String, required: true },
    type:             { type: String, enum: ['generative', 'traditional-ml', 'agent', 'decision-support'], required: true },
    riskLevel:        { type: String, enum: ['high', 'limited', 'minimal', 'unacceptable'], required: true },
    status:           { type: String, enum: ['registered', 'under-review', 'approved', 'suspended'], required: true, default: 'registered' },
    owner:            { type: String, required: true },
    department:       { type: String, required: true },
    frameworks:       [{ type: String }],
    dataAccess:       [{ type: String }],
    registeredAt:     { type: Date, default: Date.now },
    lastAssessedAt:   { type: Date, default: null },
    guardrailsEnabled:{ type: Boolean, default: false },
  },
  { timestamps: true }
);

const AiSystem = mongoose.model('AiSystem', aiSystemSchema);

// ── Seed helper ───────────────────────────────────────────────────────────────
// Inserts the canonical 4-system inventory on first startup only.
// Idempotent — skips if any document already exists.
async function seedIfEmpty() {
  const count = await AiSystem.countDocuments();
  if (count > 0) return;

  await AiSystem.insertMany([
    {
      name: 'GPT-4 Customer Support', vendor: 'Azure OpenAI', type: 'generative',
      riskLevel: 'high', status: 'approved', owner: 'Jane Smith',
      department: 'Customer Success', frameworks: ['EU AI Act', 'NIST AI RMF'],
      dataAccess: ['CRM Data', 'Support Tickets'],
      registeredAt: new Date('2025-01-15'), lastAssessedAt: new Date('2025-03-01'),
      guardrailsEnabled: true,
    },
    {
      name: 'Consent Score Predictor', vendor: 'Internal / SageMaker', type: 'traditional-ml',
      riskLevel: 'limited', status: 'approved', owner: 'Bob Lee',
      department: 'Privacy Engineering', frameworks: ['ISO 42001'],
      dataAccess: ['Consent Records', 'Behavioral Signals'],
      registeredAt: new Date('2025-02-10'), lastAssessedAt: new Date('2025-02-28'),
      guardrailsEnabled: true,
    },
    {
      name: 'DSR Auto-Classifier', vendor: 'Google Vertex AI', type: 'traditional-ml',
      riskLevel: 'minimal', status: 'registered', owner: 'Alice Wang',
      department: 'Privacy Ops', frameworks: ['NIST AI RMF'],
      dataAccess: ['DSR Requests'],
      registeredAt: new Date('2025-03-01'), lastAssessedAt: null,
      guardrailsEnabled: false,
    },
    {
      name: 'Vendor Risk Agent', vendor: 'Databricks', type: 'agent',
      riskLevel: 'high', status: 'under-review', owner: 'Carlos M',
      department: 'Third-Party Risk', frameworks: ['EU AI Act'],
      dataAccess: ['Vendor Profiles', 'Contract Data', 'Financial Records'],
      registeredAt: new Date('2025-03-05'), lastAssessedAt: null,
      guardrailsEnabled: false,
    },
  ]);
  console.log('[ai-governance-service] Seeded 4 AI systems into MongoDB');
}

async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log('[MongoDB] Connected to AI governance database');
  await seedIfEmpty();
}

module.exports = { AiSystem, connectDB };
