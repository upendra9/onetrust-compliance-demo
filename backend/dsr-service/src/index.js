const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');
const { startConsumer } = require('./kafka');
const dsrRoutes           = require('./routes/dsr.routes');
const eventsRoutes        = require('./routes/events.routes');
const notificationsRoutes = require('./routes/notifications.routes');

const app = express();
const PORT = process.env.PORT || 3002;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-App-Name', 'X-Request-Id'],
}));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/dsrs',          dsrRoutes);
app.use('/api/events',        eventsRoutes);
app.use('/api/notifications', notificationsRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'dsr-service' });
});

// ── Startup ───────────────────────────────────────────────────────────────────
// Connect MongoDB first (Kafka consumer needs db models ready),
// then start the Kafka consumer, then start the HTTP server.
async function start() {
  await connectDB(process.env.MONGO_URI || 'mongodb://admin:secret@localhost:27017/onetrust?authSource=admin');
  await startConsumer(); // Kafka consumer runs in the background
  app.listen(PORT, () => {
    console.log(`[dsr-service] Listening on :${PORT}`);
  });
}

start().catch((err) => {
  console.error('[dsr-service] Startup failed:', err);
  process.exit(1);
});
