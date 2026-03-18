// ── OpenTelemetry — ai-governance-service ────────────────────────────────────
// Must be required FIRST in index.js before any other module.
// Instruments: HTTP (Express routes), MongoDB (mongoose).
//
// Trace flow:
//   Angular fetch (traceparent header)
//     → HTTP span [ai-governance-service]
//       → MongoDB span (find / save / update aiSystems)
//
// Exporter: OTLP/HTTP → Jaeger all-in-one at :4318
//   View traces: http://localhost:16686 → service: ai-governance-service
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
    [ATTR_SERVICE_NAME]:    'ai-governance-service',
    [ATTR_SERVICE_VERSION]: '1.0.0',
    'deployment.environment': process.env.NODE_ENV || 'development',
  }),
  traceExporter: exporter,
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-http':     { enabled: true },
      '@opentelemetry/instrumentation-express':  { enabled: true },
      '@opentelemetry/instrumentation-mongoose': { enabled: true },
      '@opentelemetry/instrumentation-dns':      { enabled: false },
      '@opentelemetry/instrumentation-net':      { enabled: false },
    }),
  ],
});

sdk.start();
console.debug('[OTel] ai-governance-service tracing → ', process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318');

process.on('SIGTERM', () => sdk.shutdown().finally(() => process.exit(0)));
