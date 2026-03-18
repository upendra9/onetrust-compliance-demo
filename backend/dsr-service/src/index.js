require('./otel'); // must be first — patches require() before any other module loads
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');
const { startConsumer } = require('./kafka');
const dsrRoutes           = require('./routes/dsr.routes');
const eventsRoutes        = require('./routes/events.routes');
const notificationsRoutes = require('./routes/notifications.routes');
const { register, metricsMiddleware } = require('./metrics');
const swaggerUi = require('swagger-ui-express');
const { swaggerSpec, swaggerUiOptions } = require('./swagger');

const app = express();
const PORT = process.env.PORT || 3002;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(metricsMiddleware);
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-App-Name', 'X-Request-Id', 'traceparent', 'tracestate'],
  exposedHeaders: ['traceparent'],
}));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/dsrs',          dsrRoutes);
app.use('/api/events',        eventsRoutes);
app.use('/api/notifications', notificationsRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'dsr-service' });
});

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));
app.get('/api-docs.json', (_req, res) => { res.json(swaggerSpec); });

// Prometheus metrics scrape endpoint
app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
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
