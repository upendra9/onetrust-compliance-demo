// ── DSR Model ─────────────────────────────────────────────────────────────────
// Demonstrates: TypeScript interfaces, enums

export enum DsrType {
  Access      = 'access',
  Deletion    = 'deletion',
  Rectification = 'rectification',
  Portability = 'portability',
  OptOut      = 'opt-out',
}

export enum DsrStatus {
  Submitted   = 'submitted',
  InProgress  = 'in-progress',
  AwaitingVerification = 'awaiting-verification',
  Completed   = 'completed',
  Rejected    = 'rejected',
}

export interface DsrRequest {
  id: string;
  type: DsrType;
  status: DsrStatus;
  requesterEmail: string;
  requesterName: string;
  submittedAt: Date;
  dueDate: Date;
  completedAt: Date | null;
  notes: string;
  assignedTo: string;
  linkedConsentId?: string;
}
