const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');
const aiSystemsRoutes = require('./routes/ai-systems.routes');

const app  = express();
const PORT = process.env.PORT || 3003;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-App-Name', 'X-Request-Id'],
}));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/ai-systems', aiSystemsRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ai-governance-service' });
});

// ── Startup ───────────────────────────────────────────────────────────────────
async function start() {
  await connectDB(
    process.env.MONGO_URI || 'mongodb://admin:secret@localhost:27017/onetrust?authSource=admin'
  );
  app.listen(PORT, () => {
    console.log(`[ai-governance-service] Listening on :${PORT}`);
  });
}

start().catch((err) => {
  console.error('[ai-governance-service] Startup failed:', err);
  process.exit(1);
});
