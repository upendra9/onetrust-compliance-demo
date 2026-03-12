// ── ApiModeService ────────────────────────────────────────────────────────────
// Controls whether the app uses mock data (in-memory) or real backend APIs.
//
// Toggle via URL query param:
//   http://localhost:4200            → mock mode (default — backend not needed)
//   http://localhost:4200?api=live   → live mode (calls real microservices)
//   http://localhost:4200/dsr?api=live  → works on any route
//
// This is set once at app startup (constructor) and never changes during
// the session — refresh the page to switch modes.

import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApiModeService {
  readonly isLive: boolean;

  constructor() {
    // If ?api=live is present, persist it to sessionStorage so refreshing
    // on any route (e.g. /consent without the param) keeps live mode active.
    const param = new URLSearchParams(window.location.search).get('api');
    if (param === 'live') {
      sessionStorage.setItem('apiMode', 'live');
    } else if (param === 'mock') {
      sessionStorage.removeItem('apiMode');
    }
    this.isLive = sessionStorage.getItem('apiMode') === 'live';

    console.log(
      `[ApiMode] Running in ${this.isLive ? '🟢 LIVE backend' : '🟡 MOCK data'} mode` +
      (this.isLive ? '' : ' — add ?api=live to URL to use real backend')
    );
  }
}
