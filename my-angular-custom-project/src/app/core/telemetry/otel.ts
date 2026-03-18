// ── OpenTelemetry Initialisation ───────────────────────────────────────────
// Bootstrapped once in main.ts before Angular starts.
// Instruments:
//   - HTTP fetch calls (auto-instrumented) → one span per API request
//   - Document load timing → initial page performance span
//   - User interactions (click events) → interaction spans
//
// Exporter: OTLP/HTTP → http://localhost:4318/v1/traces
//   Compatible with Jaeger, Grafana Tempo, Honeycomb, or any OTLP collector.
//   In production: set window.__OTEL_EXPORTER_URL__ via index.html or CDN edge.
//
// All telemetry is NO-OP when the collector is unreachable — app never breaks.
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
