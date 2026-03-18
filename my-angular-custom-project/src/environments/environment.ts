// ── Development Environment ───────────────────────────────────────────────────
// Used when running: ng serve
//
// Backend services run locally via Docker Compose (see backend/docker-compose.yml)
// or via npm run dev in each service folder.
export const environment = {
  production: false,
  consentServiceUrl: 'http://localhost:3001',
  dsrServiceUrl: 'http://localhost:3002',
  aiGovernanceServiceUrl: 'http://localhost:3003',
};
