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
  _id?:        string;   // present on MongoDB-backed events; absent on mock seed
  messageId:   string;   // Kafka eventId
  topic:       string;   // e.g. 'consent.updated'
  eventType:   string;   // e.g. 'CONSENT_UPDATED'
  content:     Record<string, unknown>; // full payload object
  linkedDsrId: string | null;
  receivedAt:  string;   // ISO date string from MongoDB
}

// Notification item — received from GET /api/notifications on the dsr-service.
// id is a stable dedup key (e.g. "new_dsr:<_id>") used by DsrService to avoid
// firing the same toast more than once per browser session.
export interface ApiNotification {
  id:        string;
  type:      'new_dsr' | 'overdue_dsr' | 'linked_event';
  severity:  'info' | 'warning' | 'success';
  message:   string;
  entityId:  string;
  createdAt: string; // ISO date string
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
