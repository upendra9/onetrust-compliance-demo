require('./otel'); // must be first — patches require() before any other module loads
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');
const aiSystemsRoutes = require('./routes/ai-systems.routes');
const { register, metricsMiddleware } = require('./metrics');
const swaggerUi = require('swagger-ui-express');
const { swaggerSpec, swaggerUiOptions } = require('./swagger');

const app  = express();
const PORT = process.env.PORT || 3003;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(metricsMiddleware);
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-App-Name', 'X-Request-Id', 'traceparent', 'tracestate'],
  exposedHeaders: ['traceparent'],
}));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/ai-systems', aiSystemsRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ai-governance-service' });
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
