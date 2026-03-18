// ── Prometheus Metrics — dsr-service ─────────────────────────────────────────
'use strict';

const client = require('prom-client');

client.collectDefaultMetrics({ prefix: 'dsr_' });

// ── HTTP ──────────────────────────────────────────────────────────────────────
const httpRequestDuration = new client.Histogram({
  name: 'dsr_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
});

const httpRequestsTotal = new client.Counter({
  name: 'dsr_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

// ── Business Metrics ──────────────────────────────────────────────────────────
const dsrSubmissionsTotal = new client.Counter({
  name: 'dsr_submissions_total',
  help: 'Total DSR submissions',
  labelNames: ['type', 'status'],
});

const dsrStatusUpdatesTotal = new client.Counter({
  name: 'dsr_status_updates_total',
  help: 'Total DSR status transitions',
  labelNames: ['from_status', 'to_status'],
});

const kafkaConsumedTotal = new client.Counter({
  name: 'dsr_kafka_consumed_total',
  help: 'Total Kafka messages consumed (consent.updated topic)',
  labelNames: ['status'],
});

const kafkaEventLinksTotal = new client.Counter({
  name: 'dsr_kafka_event_links_total',
  help: 'Total consent events linked to a DSR',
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
  dsrSubmissionsTotal,
  dsrStatusUpdatesTotal,
  kafkaConsumedTotal,
  kafkaEventLinksTotal,
};
