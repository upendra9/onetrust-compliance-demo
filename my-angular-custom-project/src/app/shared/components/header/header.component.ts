// ── HeaderComponent ───────────────────────────────────────────────────────────
// Demonstrates: standalone component, @Output EventEmitter, async pipe, OnPush

import { Component, Output, EventEmitter, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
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
export class HeaderComponent {
  // @Output — emits upward to parent (app.component) when menu toggle clicked
  @Output() menuToggled = new EventEmitter<void>();

  private notificationSvc = inject(NotificationService);
  readonly apiMode = inject(ApiModeService);

  // async pipe subscribes/unsubscribes automatically in template
  notification$ = this.notificationSvc.notifications$;

  activeNotification: Notification | null = null;

  constructor() {
    // Subscribe to notifications and auto-dismiss
    this.notificationSvc.notifications$.subscribe(n => {
      this.activeNotification = n;
      setTimeout(() => (this.activeNotification = null), n.duration ?? 4000);
    });
  }

  onMenuClick(): void {
    this.menuToggled.emit();
  }
}
