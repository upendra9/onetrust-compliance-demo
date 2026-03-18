import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { initTelemetry } from './app/core/telemetry/otel';

// Initialise OpenTelemetry before Angular bootstraps so all HTTP calls
// made during app startup are captured as spans.
initTelemetry();

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
