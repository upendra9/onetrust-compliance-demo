// ── AiGovernanceService ───────────────────────────────────────────────────────
// Demonstrates: BehaviorSubject, RxJS operators (map, filter), HttpClient
//
// Supports two modes (toggle via URL param ?api=live):
//   mock mode (default) → runs with seeded in-memory data — no backend needed
//   live mode           → calls ai-governance-service microservice at localhost:3003

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, catchError, tap, map } from 'rxjs';
import { AiSystem, RiskAssessment, RiskLevel } from '../models/ai-system.model';
import { ApiModeService } from './api-mode.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AiGovernanceService {
  private http    = inject(HttpClient);
  private apiMode = inject(ApiModeService);

  private systemsSubject     = new BehaviorSubject<AiSystem[]>(this.apiMode.isLive ? [] : this.seedSystems());
  private assessmentsSubject = new BehaviorSubject<RiskAssessment[]>([]);
  private backendDownSubject = new BehaviorSubject<string | null>(null);

  systems$:     Observable<AiSystem[]>     = this.systemsSubject.asObservable();
  backendDown$: Observable<string | null>  = this.backendDownSubject.asObservable();

  // Derived: high-risk systems only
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

  // ── loadFromApi ──────────────────────────────────────────────────────────────
  // mock mode: returns seeded in-memory data
  // live mode: fetches from ai-governance-service at localhost:3003
  loadFromApi(): Observable<AiSystem[]> {
    if (!this.apiMode.isLive) {
      const seed = this.seedSystems();
      this.systemsSubject.next(seed);
      return of(seed);
    }

    return this.http.get<any[]>(`${environment.aiGovernanceServiceUrl}/api/ai-systems`).pipe(
      tap(raw => {
        this.backendDownSubject.next(null);
        const normalized: AiSystem[] = raw.map(s => ({
          ...s,
          id: s._id ?? s.id,
          registeredAt:   s.registeredAt   ? new Date(s.registeredAt)   : new Date(),
          lastAssessedAt: s.lastAssessedAt  ? new Date(s.lastAssessedAt) : null,
        }));
        this.systemsSubject.next(normalized);
      }),
      map(raw => raw as AiSystem[]),
      catchError(err => {
        const msg = `AI Governance backend unreachable (${environment.aiGovernanceServiceUrl}) — ${err.message ?? err.status ?? 'connection refused'}.`;
        console.warn('[AiGovernanceService]', msg);
        this.backendDownSubject.next(msg);
        this.systemsSubject.next(this.seedSystems()); // fall back to mock data
        return of([] as AiSystem[]);
      })
    );
  }

  // ── CRUD ─────────────────────────────────────────────────────────────────────

  register(system: AiSystem): void {
    this.systemsSubject.next([...this.systemsSubject.getValue(), system]);

    if (this.apiMode.isLive) {
      this.http.post(`${environment.aiGovernanceServiceUrl}/api/ai-systems`, system)
        .subscribe({ error: err => console.warn('[AiGovernanceService] Register failed:', err.message) });
    }
  }

  updateRisk(id: string, riskLevel: RiskLevel): void {
    const updated = this.systemsSubject.getValue().map(s =>
      s.id === id ? { ...s, riskLevel, lastAssessedAt: new Date() } : s
    );
    this.systemsSubject.next(updated);

    if (this.apiMode.isLive) {
      this.http.patch(`${environment.aiGovernanceServiceUrl}/api/ai-systems/${id}/risk`, { riskLevel })
        .subscribe({ error: err => console.warn('[AiGovernanceService] Risk update failed:', err.message) });
    }
  }

  toggleGuardrails(id: string): void {
    const updated = this.systemsSubject.getValue().map(s =>
      s.id === id ? { ...s, guardrailsEnabled: !s.guardrailsEnabled } : s
    );
    this.systemsSubject.next(updated);

    if (this.apiMode.isLive) {
      this.http.patch(`${environment.aiGovernanceServiceUrl}/api/ai-systems/${id}/guardrails`, {})
        .subscribe({ error: err => console.warn('[AiGovernanceService] Guardrail toggle failed:', err.message) });
    }
  }

  addAssessment(assessment: RiskAssessment): void {
    this.assessmentsSubject.next([...this.assessmentsSubject.getValue(), assessment]);
    this.updateRisk(assessment.systemId, assessment.riskLevel);
  }

  trackBySystemId(_index: number, system: AiSystem): string {
    return system.id;
  }

  // ── Seed data ─────────────────────────────────────────────────────────────
  // Used in mock mode and as fallback if live backend is unreachable.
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
