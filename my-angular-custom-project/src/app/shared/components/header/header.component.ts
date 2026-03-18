// ── HeaderComponent ───────────────────────────────────────────────────────────
// Demonstrates: standalone component, @Output EventEmitter, async pipe, OnPush

import { Component, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { NotificationService, Notification } from '../../../core/services/notification.service';
import { ApiModeService } from '../../../core/services/api-mode.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit, OnDestroy {
  // @Output — emits upward to parent (app.component) when menu toggle clicked
  @Output() menuToggled = new EventEmitter<void>();

  private notificationSvc = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);
  readonly apiMode = inject(ApiModeService);

  private destroy$ = new Subject<void>();
  activeNotification: Notification | null = null;

  ngOnInit(): void {
    this.notificationSvc.notifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(n => {
        this.activeNotification = n;
        this.cdr.markForCheck();
        setTimeout(() => {
          this.activeNotification = null;
          this.cdr.markForCheck();
        }, n.duration ?? 4000);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onMenuClick(): void {
    this.menuToggled.emit();
  }
}
