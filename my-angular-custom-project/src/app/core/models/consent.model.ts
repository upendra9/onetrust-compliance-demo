// ── Consent Model ─────────────────────────────────────────────────────────────
// Demonstrates: TypeScript interfaces, enums, union types

export enum ConsentStatus {
  Active   = 'active',
  Opted_Out = 'opted-out',
  Pending  = 'pending',
}

export enum ConsentCategory {
  Functional   = 'functional',
  Analytics    = 'analytics',
  Marketing    = 'marketing',
  SocialMedia  = 'social-media',
}

export interface ConsentRecord {
  id: string;
  category: ConsentCategory;
  status: ConsentStatus;
  domain: string;
  lastUpdated: Date;
  expiresAt: Date | null;
  requesterEmail?: string;
}

export interface BannerConfig {
  title: string;
  description: string;
  acceptLabel: string;
  rejectLabel: string;
  showCategories: boolean;
  position: 'bottom' | 'top' | 'modal';
  theme: 'light' | 'dark';
}
