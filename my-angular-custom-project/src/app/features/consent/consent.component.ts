// ── ConsentComponent ──────────────────────────────────────────────────────────
// Demonstrates: Reactive Forms, FormBuilder, Validators, live preview via valueChanges

import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Subject, takeUntil, interval, switchMap } from 'rxjs';

import { ConsentService }      from '../../core/services/consent.service';
import { NotificationService } from '../../core/services/notification.service';
import { ApiModeService }      from '../../core/services/api-mode.service';
import { BannerConfig, ConsentCategory, ConsentRecord, ConsentStatus } from '../../core/models/consent.model';

@Component({
  selector: 'app-consent',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './consent.component.html',
  styleUrl: './consent.component.scss',
})
export class ConsentComponent implements OnInit, OnDestroy {
  private fb          = inject(FormBuilder);
  consentSvc          = inject(ConsentService);
  private notifSvc    = inject(NotificationService);
  private apiMode     = inject(ApiModeService);
  private cdr         = inject(ChangeDetectorRef);
  private destroy$    = new Subject<void>();

  readonly isLive   = this.apiMode.isLive;
  refreshing        = false;
  lastRefreshed: Date | null = null;

  records$     = this.consentSvc.records$;
  backendDown$ = this.consentSvc.backendDown$;
  // Live preview from BehaviorSubject
  preview: BannerConfig | null = null;

  // Enums exposed to template
  readonly ConsentCategory = ConsentCategory;
  readonly ConsentStatus   = ConsentStatus;

  // Add-record inline form
  showAddForm = false;
  addForm = this.fb.group({
    id:             [crypto.randomUUID()],           // auto-generated, editable
    requesterEmail: ['', [Validators.required, Validators.email]],
    category:       [ConsentCategory.Analytics, Validators.required],
    status:         [ConsentStatus.Active,      Validators.required],
    domain:         ['onetrust.com',            Validators.required],
  });

  // Reactive Form — FormBuilder creates FormGroup with typed controls
  bannerForm = this.fb.group({
    title:          ['We Value Your Privacy',  [Validators.required, Validators.minLength(5)]],
    description:    ['We use cookies to enhance your experience.', [Validators.required]],
    acceptLabel:    ['Accept All',  Validators.required],
    rejectLabel:    ['Reject All',  Validators.required],
    showCategories: [true],
    position:       ['bottom' as 'bottom' | 'top' | 'modal'],
    theme:          ['light' as 'light' | 'dark'],
  });

  ngOnInit(): void {
    // Initial load
    this.consentSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.lastRefreshed = new Date();
      this.cdr.markForCheck();
    });

    // Live mode: auto-poll every 30s so external changes (curl, Swagger, test-flow.sh) appear
    if (this.isLive) {
      interval(30_000).pipe(
        switchMap(() => this.consentSvc.loadFromApi()),
        takeUntil(this.destroy$),
      ).subscribe(() => {
        this.lastRefreshed = new Date();
        this.cdr.markForCheck();
      });
    }

    // Load current config into form
    this.consentSvc.config$.pipe(takeUntil(this.destroy$)).subscribe(config => {
      this.bannerForm.patchValue(config, { emitEvent: false });
      this.preview = config;
    });

    // Live preview — valueChanges fires on every keystroke
    this.bannerForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
      this.preview = val as BannerConfig;
    });
  }

  onRefresh(): void {
    this.refreshing = true;
    this.cdr.markForCheck();
    this.consentSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.lastRefreshed = new Date();
        this.refreshing = false;
        this.notifSvc.success('Records reloaded from backend.');
        this.cdr.markForCheck();
      },
      error: () => {
        this.refreshing = false;
        this.cdr.markForCheck();
      }
    });
  }

  onSave(): void {
    if (this.bannerForm.invalid) {
      this.notifSvc.error('Please fix validation errors before saving.');
      this.bannerForm.markAllAsTouched();
      return;
    }
    this.consentSvc.updateConfig(this.bannerForm.value as BannerConfig);
    this.notifSvc.success('Banner configuration saved!');
  }

  onReset(): void {
    this.bannerForm.reset({
      title: 'We Value Your Privacy',
      description: 'We use cookies to enhance your experience.',
      acceptLabel: 'Accept All', rejectLabel: 'Reject All',
      showCategories: true, position: 'bottom', theme: 'light',
    });
    this.notifSvc.info('Form reset to defaults.');
  }

  regenerateId(): void {
    this.addForm.patchValue({ id: crypto.randomUUID() });
  }

  onAddRecord(): void {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }
    const v = this.addForm.value;
    const record: ConsentRecord = {
      id:             v.id!,
      requesterEmail: v.requesterEmail!,
      category:       v.category as ConsentCategory,
      status:         v.status as ConsentStatus,
      domain:         v.domain!,
      lastUpdated:    new Date(),
      expiresAt:      null,
    };
    this.consentSvc.upsert(record);
    this.notifSvc.success(`Record added for ${record.requesterEmail}`);
    this.showAddForm = false;
    this.addForm.reset({ id: crypto.randomUUID(), category: ConsentCategory.Analytics, status: ConsentStatus.Active, domain: 'onetrust.com', requesterEmail: '' });
  }

  onDelete(id: string): void {
    this.consentSvc.delete(id);
    this.notifSvc.info('Record deleted.');
  }

  onToggleStatus(record: ConsentRecord): void {
    const newStatus = record.status === ConsentStatus.Active 
      ? ConsentStatus.Opted_Out 
      : ConsentStatus.Active;
    
    this.consentSvc.updateStatus(record.id, newStatus);
    this.notifSvc.info(`Status updated to ${newStatus} for ${record.category}`);
  }

  // Convenience getter for template validation access
  get f() { return this.bannerForm.controls; }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
