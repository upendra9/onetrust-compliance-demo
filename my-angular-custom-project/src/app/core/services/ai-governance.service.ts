// ── AiGovernanceService ───────────────────────────────────────────────────────
// Demonstrates: BehaviorSubject, RxJS operators (map, filter, switchMap), risk scoring
//
// NOTE: This service is intentionally mock-only.
// There is no ai-governance-service backend in docker-compose.
// Always runs with seeded data regardless of ?api=live — by design.

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map, filter } from 'rxjs';
import { AiSystem, RiskAssessment, RiskLevel } from '../models/ai-system.model';

@Injectable({ providedIn: 'root' })
export class AiGovernanceService {
  private systemsSubject = new BehaviorSubject<AiSystem[]>(this.seedSystems());
  private assessmentsSubject = new BehaviorSubject<RiskAssessment[]>([]);

  systems$: Observable<AiSystem[]> = this.systemsSubject.asObservable();

  // Derived: high-risk systems only (RxJS filter via map)
  highRiskSystems$: Observable<AiSystem[]> = this.systems$.pipe(
    map(systems => systems.filter(s => s.riskLevel === 'high' || s.riskLevel === 'unacceptable'))
  );

  // Derived: risk summary counts
  riskSummary$ = this.systems$.pipe(
    map(systems => ({
      high:         systems.filter(s => s.riskLevel === 'high').length,
      limited:      systems.filter(s => s.riskLevel === 'limited').length,
      minimal:      systems.filter(s => s.riskLevel === 'minimal').length,
      unacceptable: systems.filter(s => s.riskLevel === 'unacceptable').length,
      total:        systems.length,
    }))
  );

  // Derived: guardrail coverage %
  guardrailCoverage$ = this.systems$.pipe(
    map(systems => {
      if (!systems.length) return 0;
      return Math.round((systems.filter(s => s.guardrailsEnabled).length / systems.length) * 100);
    })
  );

  // ── CRUD ─────────────────────────────────────────────────────────────────

  register(system: AiSystem): void {
    this.systemsSubject.next([...this.systemsSubject.getValue(), system]);
  }

  updateRisk(id: string, riskLevel: RiskLevel): void {
    const updated = this.systemsSubject.getValue().map(s =>
      s.id === id ? { ...s, riskLevel, lastAssessedAt: new Date() } : s
    );
    this.systemsSubject.next(updated);
  }

  toggleGuardrails(id: string): void {
    const updated = this.systemsSubject.getValue().map(s =>
      s.id === id ? { ...s, guardrailsEnabled: !s.guardrailsEnabled } : s
    );
    this.systemsSubject.next(updated);
  }

  addAssessment(assessment: RiskAssessment): void {
    this.assessmentsSubject.next([...this.assessmentsSubject.getValue(), assessment]);
    this.updateRisk(assessment.systemId, assessment.riskLevel);
  }

  // Track-by function for *ngFor performance
  trackBySystemId(_index: number, system: AiSystem): string {
    return system.id;
  }

  // ── Seed data ─────────────────────────────────────────────────────────────

  private seedSystems(): AiSystem[] {
    return [
      {
        id: 'ai-001', name: 'GPT-4 Customer Support', vendor: 'Azure OpenAI',
        type: 'generative', riskLevel: 'high', status: 'approved',
        owner: 'Jane Smith', department: 'Customer Success',
        frameworks: ['EU AI Act', 'NIST AI RMF'],
        dataAccess: ['CRM Data', 'Support Tickets'],
        registeredAt: new Date('2025-01-15'), lastAssessedAt: new Date('2025-03-01'),
        guardrailsEnabled: true,
      },
      {
        id: 'ai-002', name: 'Consent Score Predictor', vendor: 'Internal / SageMaker',
        type: 'traditional-ml', riskLevel: 'limited', status: 'approved',
        owner: 'Bob Lee', department: 'Privacy Engineering',
        frameworks: ['ISO 42001'],
        dataAccess: ['Consent Records', 'Behavioral Signals'],
        registeredAt: new Date('2025-02-10'), lastAssessedAt: new Date('2025-02-28'),
        guardrailsEnabled: true,
      },
      {
        id: 'ai-003', name: 'DSR Auto-Classifier', vendor: 'Google Vertex AI',
        type: 'traditional-ml', riskLevel: 'minimal', status: 'registered',
        owner: 'Alice Wang', department: 'Privacy Ops',
        frameworks: ['NIST AI RMF'],
        dataAccess: ['DSR Requests'],
        registeredAt: new Date('2025-03-01'), lastAssessedAt: null,
        guardrailsEnabled: false,
      },
      {
        id: 'ai-004', name: 'Vendor Risk Agent', vendor: 'Databricks',
        type: 'agent', riskLevel: 'high', status: 'under-review',
        owner: 'Carlos M', department: 'Third-Party Risk',
        frameworks: ['EU AI Act'],
        dataAccess: ['Vendor Profiles', 'Contract Data', 'Financial Records'],
        registeredAt: new Date('2025-03-05'), lastAssessedAt: null,
        guardrailsEnabled: false,
      },
    ];
  }
}
