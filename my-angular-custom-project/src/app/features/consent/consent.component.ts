// ── ConsentComponent ──────────────────────────────────────────────────────────
// Demonstrates: Reactive Forms, FormBuilder, Validators, live preview via valueChanges

import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { ConsentService }      from '../../core/services/consent.service';
import { NotificationService } from '../../core/services/notification.service';
import { BannerConfig, ConsentRecord, ConsentStatus } from '../../core/models/consent.model';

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
  private destroy$    = new Subject<void>();

  records$     = this.consentSvc.records$;
  backendDown$ = this.consentSvc.backendDown$;
  // Live preview from BehaviorSubject
  preview: BannerConfig | null = null;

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
    // In live mode: load consent records from the backend (Redis-cached → MongoDB).
    this.consentSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe();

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
