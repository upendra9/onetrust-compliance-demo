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
import { BehaviorSubject, Observable, of, map, tap, catchError } from 'rxjs';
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
  // Live mode starts empty — data only arrives from the real backend
  // Mock mode pre-seeds so the UI is never blank during demos
  private recordsSubject = new BehaviorSubject<ConsentRecord[]>(this.apiMode.isLive ? [] : this.seedData());
  private configSubject  = new BehaviorSubject<BannerConfig>(this.defaultConfig());
  private backendDownSubject = new BehaviorSubject<string | null>(null);

  // Emits a human-readable error message when live backend is unreachable, null when healthy
  backendDown$: Observable<string | null> = this.backendDownSubject.asObservable();

  // Public read-only observables (callers can subscribe but not push)
  records$: Observable<ConsentRecord[]> = this.recordsSubject.asObservable();
  config$:  Observable<BannerConfig>    = this.configSubject.asObservable();

  // Derived observable using RxJS map operator
  activeCount$: Observable<number> = this.records$.pipe(
    map(records => records.filter(r => r.status === ConsentStatus.Active).length)
  );

  // ── loadFromApi ──────────────────────────────────────────────────────────
  // mock mode: returns seed data — no backend needed
  // live mode: GET /api/consents from consent-service (Redis-cached).
  //   Response shape: { source: 'cache'|'db', data: [...] }
  //   If backend is unreachable, sets backendDown$ so the UI shows a prominent warning.
  //   Does NOT fall back to mock data in live mode.
  loadFromApi(): Observable<ConsentRecord[]> {
    if (!this.apiMode.isLive) {
      return of(this.recordsSubject.getValue()); // mock mode — already has seed data
    }

    return this.http.get<{ source: string; data: any[] }>(`${environment.consentServiceUrl}/api/consents`).pipe(
      tap(res => {
        this.backendDownSubject.next(null); // backend is healthy — clear any previous warning
        const normalized: ConsentRecord[] = res.data.map(r => ({
          ...r,
          id: r._id ?? r.id,
          lastUpdated: r.updatedAt ? new Date(r.updatedAt) : new Date(),
          requesterEmail: r.requesterEmail,
        }));
        this.recordsSubject.next(normalized);
      }),
      map(res => res.data as ConsentRecord[]),
      catchError(err => {
        const msg = `Live backend unreachable (${environment.consentServiceUrl}) — ${err.message ?? err.status ?? 'connection refused'}.`;
        console.warn('[ConsentService]', msg);
        this.backendDownSubject.next(msg);
        this.recordsSubject.next([]); // clear — no mock data in live mode
        return of([]);
      })
    );
  }

  // ── CRUD ─────────────────────────────────────────────────────────────────

  getAll(): ConsentRecord[] {
    return this.recordsSubject.getValue();
  }

  // ── upsert ───────────────────────────────────────────────────────────────
  // Optimistic local update — UI reflects change immediately.
  // In live mode, also POSTs to consent-service so the record is persisted
  // to MongoDB and the Redis cache is invalidated.
  upsert(record: ConsentRecord): void {
    const current = this.recordsSubject.getValue();
    const idx = current.findIndex(r => r.id === record.id);
    const updated = idx >= 0
      ? current.map(r => r.id === record.id ? record : r)
      : [...current, record];
    this.recordsSubject.next(updated);

    if (this.apiMode.isLive && idx < 0) {
      // New record — POST to backend
      this.http.post<{ data: any }>(`${environment.consentServiceUrl}/api/consents`, {
        domain:         record.domain,
        category:       record.category,
        status:         record.status,
        requesterEmail: record.requesterEmail,
      }).subscribe({
        next: (res) => {
          // Replace optimistic entry with server _id
          const serverRecord = { ...record, id: res.data._id ?? res.data.id };
          const latest = this.recordsSubject.getValue().map(r =>
            r.id === record.id ? serverRecord : r
          );
          this.recordsSubject.next(latest);
        },
        error: (err) => console.warn('[ConsentService] POST to backend failed (kept local):', err.message),
      });
    }
  }

  // ── delete ───────────────────────────────────────────────────────────────
  // Removes record from local BehaviorSubject immediately.
  // In live mode, also fires DELETE to consent-service to persist removal.
  delete(id: string): void {
    this.recordsSubject.next(this.recordsSubject.getValue().filter(r => r.id !== id));
    if (this.apiMode.isLive) {
      this.http.delete(`${environment.consentServiceUrl}/api/consents/${id}`).subscribe({
        error: (err) => console.warn('[ConsentService] DELETE to backend failed:', err.message),
      });
    }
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
        requesterEmail: previous?.requesterEmail,
      }).subscribe({
        error: (err) => console.warn('[ConsentService] Sync to backend failed (kept local):', err.message),
      });
    } else {
      // ── Mock Event Simulation ──────────────────────────────────────────────
      // To simulate the Kafka pipeline in mock mode, we flag that a change occurred.
      // DsrService will pick this up on its next notification poll.
      if (previous && status === ConsentStatus.Opted_Out) {
        (window as any)._mockPendingNotification = {
          id: `mock-notif-${Date.now()}`,
          type: 'linked_event',
          severity: 'success',
          message: `Mock Event: ${previous.category || 'Marketing'} opt-out for ${previous.requesterEmail || 'user'} — linked to DSR`,
          entityId: previous.id,
          email: previous.requesterEmail,
          category: previous.category,
          createdAt: new Date().toISOString()
        };
      }
    }
  }

  updateConfig(config: Partial<BannerConfig>): void {
    this.configSubject.next({ ...this.configSubject.getValue(), ...config });
  }

  // ── Seed data ─────────────────────────────────────────────────────────────

  private seedData(): ConsentRecord[] {
    return [
      { id: '1', category: ConsentCategory.Analytics,   status: ConsentStatus.Active,    domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null, requesterEmail: 'alice@example.com' },
      { id: '2', category: ConsentCategory.Marketing,   status: ConsentStatus.Opted_Out, domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null, requesterEmail: 'alice@example.com' },
      { id: '3', category: ConsentCategory.Functional,  status: ConsentStatus.Active,    domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null, requesterEmail: 'bob@example.com' },
      { id: '4', category: ConsentCategory.SocialMedia, status: ConsentStatus.Pending,   domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null, requesterEmail: 'dave@example.com' },
      { id: '5', category: ConsentCategory.Marketing,   status: ConsentStatus.Active,    domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null, requesterEmail: 'frank@example.com' },
      { id: '6', category: ConsentCategory.Analytics,   status: ConsentStatus.Opted_Out, domain: 'onetrust.com', lastUpdated: new Date(), expiresAt: null, requesterEmail: 'grace@example.com' },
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
