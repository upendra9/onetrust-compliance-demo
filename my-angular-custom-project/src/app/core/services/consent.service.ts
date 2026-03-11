// ── ConsentService ────────────────────────────────────────────────────────────
// Demonstrates: @Injectable, BehaviorSubject, CRUD operations, Observable pattern

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import {
  BannerConfig,
  ConsentCategory,
  ConsentRecord,
  ConsentStatus,
} from '../models/consent.model';

@Injectable({ providedIn: 'root' })
export class ConsentService {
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

  updateStatus(id: string, status: ConsentStatus): void {
    const updated = this.recordsSubject.getValue().map(r =>
      r.id === id ? { ...r, status, lastUpdated: new Date() } : r
    );
    this.recordsSubject.next(updated);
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
