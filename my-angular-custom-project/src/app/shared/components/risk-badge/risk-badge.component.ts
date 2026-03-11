// ── RiskBadgeComponent ────────────────────────────────────────────────────────
// Demonstrates: @Input, @Output, EventEmitter, standalone component reuse

import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RiskLevel } from '../../../core/models/ai-system.model';
import { RiskLevelPipe } from '../../pipes/risk-level.pipe';

@Component({
  selector: 'app-risk-badge',
  standalone: true,
  imports: [CommonModule, RiskLevelPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="risk-badge risk-badge--{{ level }}"
          [title]="level | riskLevel"
          (click)="badgeClicked.emit(level)">
      {{ level | riskLevel }}
    </span>
  `,
  styles: [`
    .risk-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      &--high         { background: #fed7d7; color: #c53030; }
      &--limited      { background: #fefcbf; color: #744210; }
      &--minimal      { background: #c6f6d5; color: #276749; }
      &--unacceptable { background: #1a1f36; color: #fff; }
    }
  `],
})
export class RiskBadgeComponent {
  @Input({ required: true }) level!: RiskLevel;
  // @Output — parent can listen: <app-risk-badge (badgeClicked)="onBadgeClick($event)">
  @Output() badgeClicked = new EventEmitter<RiskLevel>();
}
