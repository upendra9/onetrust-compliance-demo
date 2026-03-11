// ── App Routes ────────────────────────────────────────────────────────────────
// Demonstrates: lazy-loaded routes (loadComponent), route guards

import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'consent',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/consent/consent.component').then(m => m.ConsentComponent),
  },
  {
    path: 'ai-governance',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/ai-governance/ai-governance.component').then(m => m.AiGovernanceComponent),
  },
  {
    path: 'dsr',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dsr/dsr.component').then(m => m.DsrComponent),
  },
  { path: '**', redirectTo: '' },
];
