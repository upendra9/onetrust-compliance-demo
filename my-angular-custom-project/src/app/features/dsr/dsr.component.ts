// ── DsrComponent ──────────────────────────────────────────────────────────────
// Demonstrates: HttpClient, ActivatedRoute, Router, inject(), OnInit/OnDestroy

import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, map } from 'rxjs';

import { DsrService }          from '../../core/services/dsr.service';
import { NotificationService } from '../../core/services/notification.service';
import { ApiModeService }      from '../../core/services/api-mode.service';
import { DsrRequest, DsrStatus, DsrType } from '../../core/models/dsr.model';

@Component({
  selector: 'app-dsr',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dsr.component.html',
  styleUrl: './dsr.component.scss',
})
export class DsrComponent implements OnInit, OnDestroy {
  private dsrSvc   = inject(DsrService);
  private notifSvc = inject(NotificationService);
  private apiMode  = inject(ApiModeService);
  private cdr      = inject(ChangeDetectorRef);
  private route    = inject(ActivatedRoute);   // reads URL query params
  private router   = inject(Router);
  private fb       = inject(FormBuilder);
  private destroy$ = new Subject<void>();

  readonly isLive   = this.apiMode.isLive;
  refreshing        = false;
  lastRefreshed: Date | null = null;

  requests$    = this.dsrSvc.requests$;
  backendDown$ = this.dsrSvc.backendDown$;
  kafkaEvents$ = this.dsrSvc.kafkaEvents$.pipe(map(events => events.slice(0, 5)));
  showForm  = false;
  expandedEventId: string | null = null;
  today     = new Date();
  DsrStatus = DsrStatus;   // expose enum to template
  DsrType   = DsrType;

  // Track IDs that were JUST linked to trigger the row-flash animation
  recentlyLinkedIds = new Set<string>();

  newRequestForm = this.fb.group({
    requesterName:  ['', Validators.required],
    requesterEmail: ['', [Validators.required, Validators.email]],
    type:           [DsrType.Access, Validators.required],
    notes:          [''],
  });

  get f() { return this.newRequestForm.controls; }

  ngOnInit(): void {
    // ActivatedRoute — reads ?action=new from URL
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      if (params['action'] === 'new') this.showForm = true;
    });

    // Trigger HTTP load (demonstrates HttpClient + interceptor)
    this.dsrSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.lastRefreshed = new Date();
      this.cdr.markForCheck();
    });

    // ── Auto-Polling (Live & Mock) ───────────────────────────────────────────
    // We enable these in BOTH modes for the demo so the "Kafka Link" story works
    // even without the full backend running.
    // All subscriptions are cleaned up by takeUntil(destroy$) in ngOnDestroy.
    
    // Seed notification dedup set silently on first load
    this.dsrSvc.loadNotifications().pipe(takeUntil(this.destroy$)).subscribe();
    
    // Start background intervals
    this.dsrSvc.startDsrPolling().pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.lastRefreshed = new Date();
      this.cdr.markForCheck();
    });
    this.dsrSvc.startKafkaPolling().pipe(takeUntil(this.destroy$)).subscribe();
    
    // Notification polling: triggers the row-flash and toast
    this.dsrSvc.startNotificationPolling().pipe(takeUntil(this.destroy$)).subscribe(items => {
      items.forEach(item => {
        if (item.type === 'linked_event') {
          // Trigger the 3-second CSS flash animation on the DSR row
          const id = item.entityId || 'dsr-001';
          this.recentlyLinkedIds.add(id);
          this.cdr.markForCheck();
          
          // Remove after animation finishes + buffer
          setTimeout(() => {
            this.recentlyLinkedIds.delete(id);
            this.cdr.markForCheck();
          }, 10000);
        }
      });
    });
  }

  refresh(): void {
    this.refreshing = true;
    this.cdr.markForCheck();
    
    this.dsrSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.lastRefreshed = new Date();
        this.refreshing = false;
        this.notifSvc.success('Queue reloaded from backend.');
        this.cdr.markForCheck();
      },
      error: () => {
        this.refreshing = false;
        this.cdr.markForCheck();
      }
    });
    
    this.dsrSvc.loadKafkaEvents().pipe(takeUntil(this.destroy$)).subscribe();
  }

  // Helper to highlight DSR rows linked to a recent consent event
  isRecent(r: DsrRequest): boolean {
    return !!r.linkedConsentId;
  }

  parseLastEvent(notes: string): string {
    if (!notes) return '';
    const lines = notes.split('\n');
    const lastAuto = lines.reverse().find(l => l.includes('[auto]'));
    if (!lastAuto) return '';
    const text = lastAuto.replace('[auto] ', '');
    // Replace any ISO 8601 UTC timestamp with user's local timezone (including seconds + tz name)
    return text.replace(
      /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g,
      (iso) => new Date(iso).toLocaleString(undefined, {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        timeZoneName: 'short'
      })
    );
  }

  openForm(): void {
    this.showForm = true;
    // Router — programmatic navigation with query params
    this.router.navigate([], { queryParams: { action: 'new' }, queryParamsHandling: 'merge' });
  }

  closeForm(): void {
    this.showForm = false;
    this.router.navigate([], { queryParams: { action: null }, queryParamsHandling: 'merge' });
    this.newRequestForm.reset({ type: DsrType.Access });
  }

  onSubmit(): void {
    if (this.newRequestForm.invalid) {
      this.newRequestForm.markAllAsTouched();
      return;
    }
    const v = this.newRequestForm.value;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    this.dsrSvc.submit({
      type:           v.type as DsrType,
      status:         DsrStatus.Submitted,
      requesterName:  v.requesterName!,
      requesterEmail: v.requesterEmail!,
      dueDate,
      notes:          v.notes ?? '',
      assignedTo:     'Unassigned',
    });

    this.notifSvc.success('DSR submitted successfully!');
    this.closeForm();
  }

  updateStatus(id: string, status: DsrStatus): void {
    this.dsrSvc.updateStatus(id, status);
    this.notifSvc.success(`Request ${id} updated to ${status}`);
  }

  toggleExpand(id: string): void {
    this.expandedEventId = this.expandedEventId === id ? null : id;
    this.cdr.markForCheck();
  }

  formatJson(content: Record<string, unknown>): string {
    return JSON.stringify(content, null, 2);
  }

  trackById(_i: number, r: DsrRequest): string { return r.id; }
  trackByEventId(_i: number, e: { _id?: string; messageId: string }): string { return e._id ?? e.messageId; }

  contentPreview(content: Record<string, unknown>): string {
    const str = JSON.stringify(content);
    return str.slice(0, 80) + (str.length > 80 ? '…' : '');
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
