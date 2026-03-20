// ── AuthGuard ─────────────────────────────────────────────────────────────────
// Demonstrates: CanActivateFn (Angular 17+ functional guard),
//               Router injection, route protection

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// Simulated auth state — in a real app this would come from an AuthService
let isAuthenticated = true;

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  if (isAuthenticated) {
    console.debug(`[AuthGuard] ✔ Access granted to ${state.url}`);
    return true;
  }

  console.debug(`[AuthGuard] ✖ Access denied to ${state.url} — redirecting to /`);
  router.navigate(['/']);
  return false;
};

// Utility to toggle auth state in demo/dev
export function setAuthState(value: boolean): void {
  isAuthenticated = value;
}
