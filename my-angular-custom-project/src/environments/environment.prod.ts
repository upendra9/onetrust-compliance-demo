// ── Production Environment ────────────────────────────────────────────────────
// Used when running: ng build --configuration production
//
// In production, services are behind a reverse proxy (Nginx/Ingress),
// so URLs are relative paths, not localhost addresses.
export const environment = {
  production: true,
  consentServiceUrl: '/api/consent',
  dsrServiceUrl: '/api/dsr',
  aiGovernanceServiceUrl: '/api/ai-governance',
};
