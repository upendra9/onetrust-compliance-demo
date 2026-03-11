// ── NotificationService ───────────────────────────────────────────────────────
// Demonstrates: Subject (fire-and-forget), cross-component messaging

import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  duration?: number;   // ms, default 4000
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  // Subject (not BehaviorSubject) — no initial value, just a stream of events
  private notificationSubject = new Subject<Notification>();
  notifications$: Observable<Notification> = this.notificationSubject.asObservable();

  success(message: string, duration = 4000): void {
    this.emit({ type: 'success', message, duration });
  }

  error(message: string, duration = 6000): void {
    this.emit({ type: 'error', message, duration });
  }

  warning(message: string, duration = 5000): void {
    this.emit({ type: 'warning', message, duration });
  }

  info(message: string, duration = 4000): void {
    this.emit({ type: 'info', message, duration });
  }

  private emit(partial: Omit<Notification, 'id'>): void {
    this.notificationSubject.next({ ...partial, id: `notif-${Date.now()}` });
  }
}
