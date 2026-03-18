// ── OpenTelemetry Initialisation (Angular Browser) ────────────────────────
// Bootstrapped once in main.ts before Angular starts.
//
// END-TO-END TRACE FLOW:
//   Browser click / navigation
//     → fetch span [onetrust-angular] — carries W3C traceparent header
//       → HTTP span [consent-service | dsr-service | ai-governance-service]
//         → MongoDB span (find / save)
//         → Redis span (cache hit/miss)      ← consent-service only
//         → Kafka producer span              ← consent-service only
//           → Kafka consumer span [dsr-service] ← linked via Kafka headers
//             → MongoDB span (DSR link)
//
// All spans share the same traceId — searchable in Jaeger by traceId or service.
//
// Exporter: OTLP/HTTP → http://localhost:4318 (Jaeger all-in-one)
//   View traces: http://localhost:16686
//   In production: set window.__OTEL_EXPORTER_URL__ at edge / index.html.
//
// NO-OP when collector unreachable — app never breaks.
// ───────────────────────────────────────────────────────────────────────────

import { WebTracerProvider, BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter }                     from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes, defaultResource } from '@opentelemetry/resources';
import { registerInstrumentations }              from '@opentelemetry/instrumentation';
import { getWebAutoInstrumentations }            from '@opentelemetry/auto-instrumentations-web';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';

const COLLECTOR_URL: string =
  (window as any).__OTEL_EXPORTER_URL__ ??
  'http://localhost:4318/v1/traces';

export function initTelemetry(): void {
  const resource = defaultResource().merge(
    resourceFromAttributes({
      [ATTR_SERVICE_NAME]:      'onetrust-angular',
      [ATTR_SERVICE_VERSION]:   '1.0.0',
      'deployment.environment': isLiveMode() ? 'live' : 'mock',
    })
  );

  const exporter = new OTLPTraceExporter({ url: COLLECTOR_URL });

  const provider = new WebTracerProvider({
    resource,
    spanProcessors: [new BatchSpanProcessor(exporter)],
  });

  provider.register();

  // Auto-instrument fetch, document load, and click interactions
  registerInstrumentations({
    instrumentations: [
      getWebAutoInstrumentations({
        '@opentelemetry/instrumentation-fetch': {
          propagateTraceHeaderCorsUrls: [/localhost:\d+/],
          clearTimingResources: true,
        },
        '@opentelemetry/instrumentation-xml-http-request': { enabled: false },
        '@opentelemetry/instrumentation-document-load':    { enabled: true },
        '@opentelemetry/instrumentation-user-interaction': {
          enabled:    true,
          eventNames: ['click'],
        },
      }),
    ],
  });

  console.debug('[OTel] Tracing initialised →', COLLECTOR_URL);
}

function isLiveMode(): boolean {
  return (
    sessionStorage.getItem('apiMode') === 'live' ||
    new URLSearchParams(window.location.search).get('api') === 'live'
  );
}
