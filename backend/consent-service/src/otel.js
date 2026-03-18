// ── OpenTelemetry — consent-service ──────────────────────────────────────────
// Must be required FIRST in index.js before any other module.
// Instruments: HTTP (Express routes), MongoDB (mongoose), Redis (ioredis),
//              KafkaJS (producer), and propagates W3C traceparent from browser.
//
// Trace flow:
//   Angular fetch (traceparent header)
//     → HTTP span [consent-service]
//       → MongoDB span (find / save)
//       → Redis span (get / del)
//       → Kafka producer span (consent.updated published)
//
// Exporter: OTLP/HTTP → Jaeger all-in-one at :4318
//   View traces: http://localhost:16686 → service: consent-service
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
    [ATTR_SERVICE_NAME]:    'consent-service',
    [ATTR_SERVICE_VERSION]: '1.0.0',
    'deployment.environment': process.env.NODE_ENV || 'development',
  }),
  traceExporter: exporter,
  instrumentations: [
    getNodeAutoInstrumentations({
      // HTTP auto-extracts W3C traceparent from incoming requests
      // and injects it into outgoing requests automatically
      '@opentelemetry/instrumentation-http': { enabled: true },
      // Express: creates spans per route handler
      '@opentelemetry/instrumentation-express': { enabled: true },
      // Mongoose: spans for every find/save/update/delete
      '@opentelemetry/instrumentation-mongoose': { enabled: true },
      // IORedis: spans for every cache get/set/del
      '@opentelemetry/instrumentation-ioredis': { enabled: true },
      // KafkaJS: spans for every producer.send — carries tracecontext in headers
      '@opentelemetry/instrumentation-kafkajs': { enabled: true },
      // Suppress noisy internal DNS/net spans
      '@opentelemetry/instrumentation-dns': { enabled: false },
      '@opentelemetry/instrumentation-net': { enabled: false },
    }),
  ],
});

sdk.start();
console.debug('[OTel] consent-service tracing → ', process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318');

process.on('SIGTERM', () => sdk.shutdown().finally(() => process.exit(0)));
