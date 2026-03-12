// ── ConsentService ────────────────────────────────────────────────────────────
// Demonstrates: @Injectable, BehaviorSubject, CRUD operations, Observable pattern
//
// Supports two modes (toggle via URL param ?api=live):
//   mock mode (default) → in-memory BehaviorSubject only — no backend needed
//   live mode           → same BehaviorSubject for instant UI + HTTP sync to backend
//                         (optimistic update pattern: UI updates immediately,
//                          backend sync happens in background)

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';
import {
  BannerConfig,
  ConsentCategory,
  ConsentRecord,
  ConsentStatus,
} from '../models/consent.model';
import { ApiModeService } from './api-mode.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ConsentService {
  private http = inject(HttpClient);
  private apiMode = inject(ApiModeService);

  // BehaviorSubject holds current state and emits to all subscribers
  private recordsSubject = new BehaviorSubject<ConsentRecord[]>(this.seedData());
  private configSubject  = new BehaviorSubject<BannerConfig>(this.defaultConfig());

  // Public read-only observables (callers can subscribe but not push)
  records$: Observable<ConsentRecord[]> = this.recordsSubject.asObservable();
  config$:  Observable<BannerConfig>    = this.configSubject.asObservable();

  // Derived observable using RxJS map operator
  activeCount$: Observable<number> = this.records$.pipe(
    map(records => records.filter(r => r.status === ConsentStatus.Active).length)
  );

  // ── CRUD ─────────────────────────────────────────────────────────────────

  getAll(): ConsentRecord[] {
    return this.recordsSubject.getValue();
  }

  upsert(record: ConsentRecord): void {
    const current = this.recordsSubject.getValue();
    const idx = current.findIndex(r => r.id === record.id);
    const updated = idx >= 0
      ? current.map(r => r.id === record.id ? record : r)
      : [...current, record];
    this.recordsSubject.next(updated);
  }

  // ── updateStatus ─────────────────────────────────────────────────────────
  // Always updates local BehaviorSubject first (instant UI response — no flicker).
  // In live mode, also fires a background PUT to consent-service which:
  //   1. Saves the new status to MongoDB
  //   2. Invalidates the Redis cache
  //   3. Publishes a consent.updated event to Kafka (consumed by dsr-service)
  updateStatus(id: string, status: ConsentStatus): void {
    // Capture previous state BEFORE updating (needed for Kafka event payload)
    const previous = this.recordsSubject.getValue().find(r => r.id === id);

    // Optimistic local update — UI reflects change immediately
    const updated = this.recordsSubject.getValue().map(r =>
      r.id === id ? { ...r, status, lastUpdated: new Date() } : r
    );
    this.recordsSubject.next(updated);

    if (this.apiMode.isLive) {
      this.http.put(`${environment.consentServiceUrl}/api/consents/${id}`, {
        status,
        domain: previous?.domain ?? 'onetrust.com',
        previousStatus: previous?.status,
      }).subscribe({
        error: (err) => console.warn('[ConsentService] Sync to backend failed (kept local):', err.message),
      });
    }
  }

  updateConfig(config: Partial<BannerConfig>): void {
    this.configSubject.next({ ...this.configSubject.getValue(), ...config });
  }

  // ── Seed data ─────────────────────────────────────────────────────────────

  private seedData(): ConsentRecord[] {
    return [
      { id: '1', category: ConsentCategory.Analytics,   status: ConsentStatus.Active,    domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null },
      { id: '2', category: ConsentCategory.Marketing,   status: ConsentStatus.Opted_Out, domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null },
      { id: '3', category: ConsentCategory.Functional,  status: ConsentStatus.Active,    domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null },
      { id: '4', category: ConsentCategory.SocialMedia, status: ConsentStatus.Pending,   domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null },
    ];
  }

  private defaultConfig(): BannerConfig {
    return {
      title: 'We Value Your Privacy',
      description: 'We use cookies to enhance your browsing experience and analyze site traffic.',
      acceptLabel: 'Accept All',
      rejectLabel: 'Reject All',
      showCategories: true,
      position: 'bottom',
      theme: 'light',
    };
  }
}
