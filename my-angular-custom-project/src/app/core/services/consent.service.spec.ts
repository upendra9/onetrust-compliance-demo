// ── ConsentService Integration Tests ─────────────────────────────────────────
// Framework : Karma (runner) + Jasmine (assertions) + Angular TestBed (DI)
//
// TestBed = Angular's testing module that bootstraps a mini Angular environment
// so services can be injected exactly as they would be in the real app.
//
// TDD approach:
//   Red  → write tests against the service API before verifying behavior
//   Green → confirm BehaviorSubject emits correct state after each mutation
//   Refactor → ensure observables complete / no memory leaks in tests
// ─────────────────────────────────────────────────────────────────────────────

import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ConsentService } from './consent.service';
import { ConsentCategory, ConsentRecord, ConsentStatus } from '../models/consent.model';

describe('ConsentService', () => {
  let service: ConsentService;

  // ── Setup ─────────────────────────────────────────────────────────────────

  beforeEach(() => {
    // ConsentService now injects HttpClient for live mode — provide it in tests.
    // provideHttpClientTesting() intercepts HTTP calls so no real requests fire.
    // ApiModeService reads sessionStorage which is empty in tests → mock mode,
    // so all tests run against in-memory seed data as before.
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ConsentService);   // inject() === Angular DI in tests
  });

  // ── Instantiation ─────────────────────────────────────────────────────────

  it('should be created via Angular DI', () => {
    expect(service).toBeTruthy();
  });

  // ── Initial state ─────────────────────────────────────────────────────────

  it('should seed 4 consent records on creation', (done) => {
    // BehaviorSubject replays the last value immediately on subscribe
    service.records$.subscribe(records => {
      expect(records.length).toBe(4);
      done();   // tell Jasmine the async expectation is complete
    });
  });

  it('should count only Active records in activeCount$', (done) => {
    // Seed data has 2 Active records (Analytics + Functional)
    service.activeCount$.subscribe(count => {
      expect(count).toBe(2);
      done();
    });
  });

  // ── upsert() — INSERT path ────────────────────────────────────────────────

  it('should add a new record when id does not exist', (done) => {
    const newRecord: ConsentRecord = {
      id:          'test-new',
      category:    ConsentCategory.Analytics,
      status:      ConsentStatus.Active,
      domain:      'test.com',
      lastUpdated: new Date(),
      expiresAt:   null,
    };

    service.upsert(newRecord);

    service.records$.subscribe(records => {
      expect(records.length).toBe(5);                              // 4 seed + 1 new
      expect(records.find(r => r.id === 'test-new')).toBeTruthy();
      done();
    });
  });

  // ── upsert() — UPDATE path ────────────────────────────────────────────────

  it('should update an existing record when id already exists', (done) => {
    const updated: ConsentRecord = {
      id:          '1',                          // matches seed record id='1'
      category:    ConsentCategory.Analytics,
      status:      ConsentStatus.Opted_Out,      // changed from Active → Opted_Out
      domain:      'onetrust.com',
      lastUpdated: new Date(),
      expiresAt:   null,
    };

    service.upsert(updated);

    service.records$.subscribe(records => {
      expect(records.length).toBe(4);            // count unchanged
      expect(records.find(r => r.id === '1')?.status).toBe(ConsentStatus.Opted_Out);
      done();
    });
  });

  // ── updateStatus() ────────────────────────────────────────────────────────

  it('should update status of a specific record by id', (done) => {
    service.updateStatus('2', ConsentStatus.Active);   // record '2' was Opted_Out

    service.records$.subscribe(records => {
      const record = records.find(r => r.id === '2');
      expect(record?.status).toBe(ConsentStatus.Active);
      done();
    });
  });

  it('should set lastUpdated timestamp when status changes', (done) => {
    const before = new Date();
    service.updateStatus('1', ConsentStatus.Pending);

    service.records$.subscribe(records => {
      const updatedAt = records.find(r => r.id === '1')?.lastUpdated;
      expect(updatedAt!.getTime()).toBeGreaterThanOrEqual(before.getTime());
      done();
    });
  });

  // ── updateConfig() ────────────────────────────────────────────────────────

  it('should merge partial config without overwriting unchanged fields', (done) => {
    service.updateConfig({ theme: 'dark' });     // only change theme

    service.config$.subscribe(config => {
      expect(config.theme).toBe('dark');
      expect(config.title).toBe('We Value Your Privacy');   // unchanged
      done();
    });
  });

  // ── Observable isolation (no memory leaks) ────────────────────────────────

  it('should not share state between TestBed instances (providedIn root re-created)', () => {
    // Each beforeEach() creates a fresh TestBed — service is reinstantiated
    // This test verifies the seed count is always 4, not accumulated across tests
    expect(service.getAll().length).toBe(4);
  });
});
