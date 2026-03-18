require('./otel'); // must be first — patches require() before any other module loads
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');
const { connectRedis } = require('./redis');
const { connectProducer } = require('./kafka');
const consentRoutes = require('./routes/consent.routes');
const { register, metricsMiddleware } = require('./metrics');
const swaggerUi = require('swagger-ui-express');
const { swaggerSpec, swaggerUiOptions } = require('./swagger');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(metricsMiddleware);
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  // Must include the headers that Angular's authInterceptor adds to every request
  allowedHeaders: ['Content-Type', 'X-App-Name', 'X-Request-Id', 'traceparent', 'tracestate'],
  exposedHeaders: ['traceparent'],
}));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/consents', consentRoutes);

// Health check — used by K8s liveness + readiness probes
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'consent-service' });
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
