// ── DsrService ────────────────────────────────────────────────────────────────
// Demonstrates: HttpClient with mock JSON, Observable, error handling

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, catchError, tap } from 'rxjs';
import { DsrRequest, DsrStatus, DsrType } from '../models/dsr.model';

@Injectable({ providedIn: 'root' })
export class DsrService {
  // inject() is the modern Angular DI pattern (alternative to constructor injection)
  private http = inject(HttpClient);

  private requestsSubject = new BehaviorSubject<DsrRequest[]>(this.seedData());
  requests$: Observable<DsrRequest[]> = this.requestsSubject.asObservable();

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

  // HttpClient example — loads from assets/data/dsr-mock.json
  loadFromApi(): Observable<DsrRequest[]> {
    return this.http.get<DsrRequest[]>('assets/data/dsr-mock.json').pipe(
      tap(data => this.requestsSubject.next(data)),
      catchError(err => {
        console.error('[DsrService] Failed to load DSR data:', err);
        return of(this.seedData());   // fallback to seed data
      })
    );
  }

  submit(request: Omit<DsrRequest, 'id' | 'submittedAt' | 'completedAt'>): void {
    const newRequest: DsrRequest = {
      ...request,
      id: `dsr-${Date.now()}`,
      submittedAt: new Date(),
      completedAt: null,
    };
    this.requestsSubject.next([newRequest, ...this.requestsSubject.getValue()]);
  }

  updateStatus(id: string, status: DsrStatus): void {
    const updated = this.requestsSubject.getValue().map(r =>
      r.id === id
        ? { ...r, status, completedAt: status === DsrStatus.Completed ? new Date() : null }
        : r
    );
    this.requestsSubject.next(updated);
  }

  trackById(_index: number, request: DsrRequest): string {
    return request.id;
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
}
