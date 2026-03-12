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

// Kafka event log entry — received from GET /api/events on the dsr-service
export interface KafkaEvent {
  _id:         string;
  messageId:   string;   // Kafka eventId
  topic:       string;   // e.g. 'consent.updated'
  eventType:   string;   // e.g. 'CONSENT_UPDATED'
  content:     Record<string, unknown>; // full payload object
  linkedDsrId: string | null;
  receivedAt:  string;   // ISO date string from MongoDB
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
