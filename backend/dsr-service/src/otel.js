// ── OpenTelemetry — dsr-service ───────────────────────────────────────────────
// Must be required FIRST in index.js before any other module.
// Instruments: HTTP (Express routes), MongoDB (mongoose), KafkaJS (consumer).
//
// Trace flow (continued from consent-service):
//   Kafka consumer span [dsr-service] ← linked to producer span via Kafka headers
//     → MongoDB span (find DSR by email)
//     → MongoDB span (updateOne — set linkedConsentId)
//     → MongoDB span (save KafkaEventLog)
//
//   Angular fetch (traceparent header)
//     → HTTP span [dsr-service] (GET /api/dsrs, GET /api/events, GET /api/notifications)
//       → MongoDB span
//
// Exporter: OTLP/HTTP → Jaeger all-in-one at :4318
//   View traces: http://localhost:16686 → service: dsr-service
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

const { NodeSDK }                    = require('@opentelemetry/sdk-node');
const { OTLPTraceExporter }          = require('@opentelemetry/exporter-trace-otlp-http');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { resourceFromAttributes }     = require('@opentelemetry/resources');
const {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} = require('@opentelemetry/semantic-conventions');

const exporter = new OTLPTraceExporter({
  url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces',
});

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]:    'dsr-service',
    [ATTR_SERVICE_VERSION]: '1.0.0',
    'deployment.environment': process.env.NODE_ENV || 'development',
  }),
  traceExporter: exporter,
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-http':     { enabled: true },
      '@opentelemetry/instrumentation-express':  { enabled: true },
      '@opentelemetry/instrumentation-mongoose': { enabled: true },
      // KafkaJS consumer: extracts tracecontext from Kafka message headers
      // so consumer spans are linked to the producer span from consent-service
      '@opentelemetry/instrumentation-kafkajs':  { enabled: true },
      '@opentelemetry/instrumentation-dns':      { enabled: false },
      '@opentelemetry/instrumentation-net':      { enabled: false },
    }),
  ],
});

sdk.start();
console.debug('[OTel] dsr-service tracing → ', process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318');

process.on('SIGTERM', () => sdk.shutdown().finally(() => process.exit(0)));
