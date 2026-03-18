// ── DsrService ────────────────────────────────────────────────────────────────
// Demonstrates: HttpClient with mock JSON, Observable, error handling
//
// Supports two modes (toggle via URL param ?api=live):
//   mock mode (default) → loads assets/data/dsr-mock.json — no backend needed
//   live mode           → calls dsr-service microservice at localhost:3002

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, catchError, tap, map, interval, switchMap } from 'rxjs';
import { DsrRequest, DsrStatus, DsrType, KafkaEvent, ApiNotification } from '../models/dsr.model';
import { ApiModeService } from './api-mode.service';
import { NotificationService } from './notification.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DsrService {
  // inject() is the modern Angular DI pattern (alternative to constructor injection)
  private http = inject(HttpClient);
  private apiMode = inject(ApiModeService);
  private notifSvc = inject(NotificationService);

  // Tracks notification IDs already surfaced this session to avoid repeat toasts.
  // On the first loadNotifications() call, all returned IDs are added silently
  // (initialNotificationLoadDone = false) to suppress a flood on page load.
  private seenNotificationIds = new Set<string>();
  private initialNotificationLoadDone = false;

  // Live mode starts empty — data only arrives from the real backend
  // Mock mode pre-seeds so the UI is never blank during demos
  private requestsSubject     = new BehaviorSubject<DsrRequest[]>(this.apiMode.isLive ? [] : this.seedData());
  private backendDownSubject  = new BehaviorSubject<string | null>(null);
  private kafkaEventsSubject  = new BehaviorSubject<KafkaEvent[]>(this.apiMode.isLive ? [] : this.seedKafkaEvents().slice(0, 5));

  requests$:     Observable<DsrRequest[]> = this.requestsSubject.asObservable();
  // Emits a human-readable error message when live backend is unreachable, null when healthy
  backendDown$:  Observable<string | null> = this.backendDownSubject.asObservable();
  // Kafka event log — mock data in mock mode, real events from backend in live mode
  kafkaEvents$:  Observable<KafkaEvent[]>  = this.kafkaEventsSubject.asObservable();

  // Derived observables
  overdueCount$: Observable<number> = new Observable(observer => {
    this.requests$.subscribe(requests => {
      const now = new Date();
      observer.next(requests.filter(r =>
        r.status !== DsrStatus.Completed &&
        r.status !== DsrStatus.Rejected &&
        new Date(r.dueDate) < now
      ).length);
    });
  });

  // ── loadFromApi ─────────────────────────────────────────────────────────────
  // mock mode: reads static JSON from assets/ (existing behaviour, unchanged)
  // live mode: calls real dsr-service, falls back to mock if backend is down
  loadFromApi(): Observable<DsrRequest[]> {
    if (!this.apiMode.isLive) {
      return this.http.get<DsrRequest[]>('assets/data/dsr-mock.json').pipe(
        tap(data => this.requestsSubject.next(data)),
        catchError(err => {
          console.error('[DsrService] Failed to load mock DSR data:', err);
          return of(this.seedData());
        })
      );
    }

    // Live mode — calls real backend. Does NOT silently fall back.
    // If backend is unreachable, sets backendDown$ so the UI shows a prominent warning.
    return this.http.get<any[]>(`${environment.dsrServiceUrl}/api/dsrs`).pipe(
      tap(raw => {
        this.backendDownSubject.next(null); // backend is healthy — clear any previous warning
        const normalized: DsrRequest[] = raw.map(r => ({
          ...r,
          id: r._id ?? r.id,
          submittedAt: r.submittedAt ? new Date(r.submittedAt) : new Date(r.createdAt),
          linkedConsentId: r.linkedConsentId
        }));
        this.requestsSubject.next(normalized);
      }),
      map(raw => raw as DsrRequest[]),
      catchError(err => {
        const msg = `Live backend unreachable (${environment.dsrServiceUrl}) — ${err.message ?? err.status ?? 'connection refused'}.`;
        console.warn('[DsrService]', msg);
        this.backendDownSubject.next(msg);
        this.requestsSubject.next([]); // clear — no mock data in live mode
        return of([]);
      })
    );
  }

  // ── submit ──────────────────────────────────────────────────────────────────
  // mock mode: adds to local BehaviorSubject only
  // live mode: optimistic local update + POST to backend
  submit(request: Omit<DsrRequest, 'id' | 'submittedAt' | 'completedAt'>): void {
    const optimistic: DsrRequest = {
      ...request,
      id: `dsr-${Date.now()}`,
      submittedAt: new Date(),
      completedAt: null,
    };
    this.requestsSubject.next([optimistic, ...this.requestsSubject.getValue()]);

    if (this.apiMode.isLive) {
      this.http.post<{ data: DsrRequest }>(`${environment.dsrServiceUrl}/api/dsrs`, request)
        .subscribe({
          next: (res) => {
            // Replace optimistic entry with server response (gets real MongoDB _id)
            const updated = this.requestsSubject.getValue().map(r =>
              r.id === optimistic.id ? { ...r, id: (res.data as any)._id ?? res.data.id } : r
            );
            this.requestsSubject.next(updated);
          },
          error: (err) => console.warn('[DsrService] Submit to backend failed (kept local):', err.message),
        });
    }
  }

  updateStatus(id: string, status: DsrStatus): void {
    const updated = this.requestsSubject.getValue().map(r =>
      r.id === id
        ? { ...r, status, completedAt: status === DsrStatus.Completed ? new Date() : null }
        : r
    );
    this.requestsSubject.next(updated);

    if (this.apiMode.isLive) {
      this.http.patch(`${environment.dsrServiceUrl}/api/dsrs/${id}/status`, { status })
        .subscribe({
          error: (err) => console.warn('[DsrService] Status PATCH to backend failed (kept local):', err.message),
        });
    }
  }

  // ── loadKafkaEvents ──────────────────────────────────────────────────────────
  // mock mode: returns pre-seeded mock Kafka events
  // live mode: fetches real event log from GET /api/events on dsr-service
  loadKafkaEvents(): Observable<KafkaEvent[]> {
    if (!this.apiMode.isLive) {
      return of(this.seedKafkaEvents());
    }
    return this.http.get<KafkaEvent[]>(`${environment.dsrServiceUrl}/api/events?limit=5`).pipe(
      tap(events => this.kafkaEventsSubject.next(events.slice(0, 5))),
      catchError(err => {
        console.warn('[DsrService] Failed to load Kafka events:', err.message);
        this.kafkaEventsSubject.next([]); // clear — no mock data in live mode
        return of([]);
      })
    );
  }

  // ── loadNotifications ────────────────────────────────────────────────────────
  // mock mode: returns a simulated notification once per session when a consent change is detected
  // live mode: fetches GET /api/notifications and fires toasts for unseen items.
  // First call seeds seenNotificationIds silently (no toasts) to avoid flooding
  // the user with historical alerts on page load.
  loadNotifications(): Observable<ApiNotification[]> {
    if (!this.apiMode.isLive) {
      // In mock mode, check for a pending mock notification flagged by ConsentService
      const pending = (window as any)._mockPendingNotification;
      if (pending) {
        delete (window as any)._mockPendingNotification;
        
        // ── Mock "Consumption" Logic ──────────────────────────────────────────
        // When we 'receive' a notification in mock mode, we simulate the backend
        // having updated the DSR record. We find the matching DSR and link it.
        const current = this.requestsSubject.getValue();
        
        // Find the latest record matching the email from the notification
        const emailToMatch = (pending as any).email;
        let targetId = pending.entityId;

        if (emailToMatch) {
          const matched = current.filter(r => r.requesterEmail === emailToMatch).sort((a,b) => b.submittedAt.getTime() - a.submittedAt.getTime());
          if (matched.length > 0) targetId = matched[0].id;
        }

        if (!targetId && current.length > 0) targetId = current[0].id; // Fallback to first record
        
        const updated = current.map(r => {
          if (r.id === targetId) {
            return {
              ...r,
              linkedConsentId: 'c-mock-999',
              notes: r.notes + '\n[auto] ' + new Date().toLocaleTimeString() + ': Linked to ' + ((pending as any).category || 'Marketing') + ' consent opt-out event via Kafka.'
            };
          }
          return r;
        });
        
        // We also update the notification object to ensure the UI flashes the right row
        pending.entityId = targetId!;
        this.requestsSubject.next(updated);
        return of([pending]);
      }
      return of([]);
    }

    return this.http.get<ApiNotification[]>(`${environment.dsrServiceUrl}/api/notifications`).pipe(
      tap(items => {
        for (const item of items) {
          if (this.seenNotificationIds.has(item.id)) continue;
          this.seenNotificationIds.add(item.id);
          if (!this.initialNotificationLoadDone) continue; // suppress on first load
          if (item.severity === 'warning') {
            this.notifSvc.warning(item.message);
          } else if (item.severity === 'success') {
            this.notifSvc.success(item.message);
          } else {
            this.notifSvc.info(item.message);
          }
        }
        this.initialNotificationLoadDone = true;
      }),
      catchError(err => {
        console.warn('[DsrService] Failed to load notifications:', err.message);
        return of([]);
      })
    );
  }

  // ── Polling factories ────────────────────────────────────────────────────────
  // Return Observables that emit on a fixed interval using switchMap so stale
  // in-flight requests are cancelled before issuing the next. Components subscribe
  // with takeUntil(destroy$) so polling stops on navigation away.

  startDsrPolling(): Observable<DsrRequest[]> {
    return interval(10_000).pipe(switchMap(() => this.loadFromApi()));
  }

  startKafkaPolling(): Observable<KafkaEvent[]> {
    return interval(5_000).pipe(switchMap(() => this.loadKafkaEvents()));
  }

  startNotificationPolling(): Observable<ApiNotification[]> {
    return interval(5_000).pipe(switchMap(() => this.loadNotifications()));
  }

  trackById(_index: number, request: DsrRequest): string {
    return request.id;
  }

  trackByEventId(_index: number, event: KafkaEvent): string {
    return event._id ?? event.messageId;
  }

  private seedData(): DsrRequest[] {
    const now = new Date();
    const due30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const overdue = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    return [
      { id: 'dsr-001', type: DsrType.Deletion,    status: DsrStatus.InProgress, requesterEmail: 'alice@example.com', requesterName: 'Alice Johnson', submittedAt: new Date('2026-02-01'), dueDate: overdue,  completedAt: null, notes: 'GDPR Article 17 request', assignedTo: 'Privacy Team' },
      { id: 'dsr-002', type: DsrType.Access,       status: DsrStatus.Submitted,  requesterEmail: 'bob@example.com',   requesterName: 'Bob Martinez',   submittedAt: new Date('2026-03-01'), dueDate: due30,    completedAt: null, notes: 'CCPA request',         assignedTo: 'Unassigned' },
      { id: 'dsr-003', type: DsrType.Portability,  status: DsrStatus.Completed,  requesterEmail: 'carol@example.com', requesterName: 'Carol White',    submittedAt: new Date('2026-01-15'), dueDate: due30,    completedAt: new Date('2026-02-10'), notes: '', assignedTo: 'Privacy Team' },
      { id: 'dsr-004', type: DsrType.Rectification,status: DsrStatus.AwaitingVerification, requesterEmail: 'dave@example.com', requesterName: 'Dave Kim', submittedAt: new Date('2026-03-05'), dueDate: due30, completedAt: null, notes: 'Incorrect address on file', assignedTo: 'Data Ops' },
    ];
  }

  private seedKafkaEvents(): KafkaEvent[] {
    return [
      {
        _id: 'evt-mock-001',
        messageId: 'evt-a1b2c3d4-0001',
        topic: 'consent.updated',
        eventType: 'CONSENT_UPDATED',
        content: { consentId: 'c-101', status: 'opted-out', category: 'marketing', requesterEmail: 'alice@example.com' },
        linkedDsrId: 'dsr-001',
        receivedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
      },
      {
        _id: 'evt-mock-002',
        messageId: 'evt-b2c3d4e5-0002',
        topic: 'consent.updated',
        eventType: 'CONSENT_UPDATED',
        content: { consentId: 'c-102', status: 'active', category: 'analytics', requesterEmail: 'bob@example.com' },
        linkedDsrId: null,
        receivedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      },
      {
        _id: 'evt-mock-003',
        messageId: 'evt-c3d4e5f6-0003',
        topic: 'consent.updated',
        eventType: 'CONSENT_UPDATED',
        content: { consentId: 'c-103', status: 'opted-out', category: 'functional', requesterEmail: 'carol@example.com' },
        linkedDsrId: null,
        receivedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      },
    ];
  }
}
