// ── AI System Model ───────────────────────────────────────────────────────────
// Demonstrates: TypeScript interfaces, string literal union types

export type RiskLevel = 'high' | 'limited' | 'minimal' | 'unacceptable';

export type AiSystemStatus = 'registered' | 'under-review' | 'approved' | 'suspended';

export interface AiSystem {
  id: string;
  name: string;
  vendor: string;
  type: 'generative' | 'traditional-ml' | 'agent' | 'decision-support';
  riskLevel: RiskLevel;
  status: AiSystemStatus;
  owner: string;
  department: string;
  frameworks: string[];       // e.g. ['EU AI Act', 'NIST AI RMF']
  dataAccess: string[];       // datasets the model accesses
  registeredAt: Date;
  lastAssessedAt: Date | null;
  guardrailsEnabled: boolean;
}

export interface RiskAssessment {
  systemId: string;
  score: number;              // 0–100
  riskLevel: RiskLevel;
  findings: string[];
  assessedAt: Date;
  framework: string;
}
