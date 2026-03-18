// ── Prometheus Metrics — consent-service ─────────────────────────────────────
'use strict';

const client = require('prom-client');

// Default metrics: event loop lag, heap, GC, CPU, etc.
client.collectDefaultMetrics({ prefix: 'consent_' });

// ── HTTP ──────────────────────────────────────────────────────────────────────
const httpRequestDuration = new client.Histogram({
  name: 'consent_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
});

const httpRequestsTotal = new client.Counter({
  name: 'consent_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

// ── Business Metrics ──────────────────────────────────────────────────────────
const consentUpdatesTotal = new client.Counter({
  name: 'consent_updates_total',
  help: 'Total consent records created or updated',
  labelNames: ['category', 'status'],
});

const kafkaProducedTotal = new client.Counter({
  name: 'consent_kafka_produced_total',
  help: 'Total Kafka messages produced (consent.updated topic)',
  labelNames: ['status'],
});

const redisCacheHits = new client.Counter({
  name: 'consent_redis_cache_hits_total',
  help: 'Redis cache hits',
});

const redisCacheMisses = new client.Counter({
  name: 'consent_redis_cache_misses_total',
  help: 'Redis cache misses',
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
  consentUpdatesTotal,
  kafkaProducedTotal,
  redisCacheHits,
  redisCacheMisses,
};
