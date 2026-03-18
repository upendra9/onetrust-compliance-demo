const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');
const { connectRedis } = require('./redis');
const { connectProducer } = require('./kafka');
const consentRoutes = require('./routes/consent.routes');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  // Must include the headers that Angular's authInterceptor adds to every request
  allowedHeaders: ['Content-Type', 'X-App-Name', 'X-Request-Id'],
}));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/consents', consentRoutes);

// Health check — used by K8s liveness + readiness probes
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'consent-service' });
});

// ── Startup ───────────────────────────────────────────────────────────────────
// Sequential startup: connect all dependencies before accepting HTTP traffic.
// If any dependency fails, the process exits — Docker/K8s will restart it.
async function start() {
  await connectDB(process.env.MONGO_URI || 'mongodb://admin:secret@localhost:27017/onetrust?authSource=admin');
  await connectRedis(process.env.REDIS_URL || 'redis://localhost:6379');
  await connectProducer();
  app.listen(PORT, () => {
    console.log(`[consent-service] Listening on :${PORT}`);
  });
}

start().catch((err) => {
  console.error('[consent-service] Startup failed:', err);
  process.exit(1);
});
