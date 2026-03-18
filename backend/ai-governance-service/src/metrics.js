// ── Prometheus Metrics — ai-governance-service ───────────────────────────────
'use strict';

const client = require('prom-client');

client.collectDefaultMetrics({ prefix: 'ai_gov_' });

// ── HTTP ──────────────────────────────────────────────────────────────────────
const httpRequestDuration = new client.Histogram({
  name: 'ai_gov_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
});

const httpRequestsTotal = new client.Counter({
  name: 'ai_gov_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

// ── Business Metrics ──────────────────────────────────────────────────────────
const aiSystemsTotal = new client.Gauge({
  name: 'ai_gov_systems_total',
  help: 'Total AI systems registered in the inventory',
  labelNames: ['risk_level'],
});

const aiSystemUpdatesTotal = new client.Counter({
  name: 'ai_gov_system_updates_total',
  help: 'Total AI system record updates',
  labelNames: ['action'],
});

// ── Express middleware ─────────────────────────────────────────────────────────
function metricsMiddleware(req, res, next) {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    const labels = { method: req.method, route: req.route?.path || req.path, status_code: res.statusCode };
    end(labels);
    httpRequestsTotal.inc(labels);
  });
  next();
}

module.exports = {
  register: client.register,
  metricsMiddleware,
  aiSystemsTotal,
  aiSystemUpdatesTotal,
};
