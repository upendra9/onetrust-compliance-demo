// ── AiGovernanceComponent ─────────────────────────────────────────────────────
// Demonstrates: BehaviorSubject state, RxJS operators, switchMap, filter,
//               trackBy, custom pipe in template

import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';

import { AiGovernanceService } from '../../core/services/ai-governance.service';
import { NotificationService } from '../../core/services/notification.service';
import { ApiModeService }      from '../../core/services/api-mode.service';
import { RiskBadgeComponent }  from '../../shared/components/risk-badge/risk-badge.component';
import { AiSystem, RiskLevel } from '../../core/models/ai-system.model';

@Component({
  selector: 'app-ai-governance',
  standalone: true,
  imports: [CommonModule, RiskBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ai-governance.component.html',
  styleUrl: './ai-governance.component.scss',
})
export class AiGovernanceComponent implements OnInit, OnDestroy {
  private aiSvc    = inject(AiGovernanceService);
  private notifSvc = inject(NotificationService);
  readonly apiMode = inject(ApiModeService);
  private destroy$ = new Subject<void>();

  systems$     = this.aiSvc.systems$;
  riskSummary$ = this.aiSvc.riskSummary$;
  coverage$    = this.aiSvc.guardrailCoverage$;

  selectedRiskFilter: RiskLevel | 'all' = 'all';
  filteredSystems: AiSystem[] = [];

  backendDown$ = this.aiSvc.backendDown$;

  ngOnInit(): void {
    // Load from API (live mode: real backend; mock mode: seeded data)
    this.aiSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe();

    // Re-apply filter whenever the system list changes (from API or local mutations)
    this.aiSvc.systems$.pipe(takeUntil(this.destroy$)).subscribe(systems => {
      this.applyFilter(systems);
    });
  }

  setFilter(level: RiskLevel | 'all'): void {
    this.selectedRiskFilter = level;
    this.applyFilter(this.aiSvc['systemsSubject'].getValue());
  }

  private applyFilter(systems: AiSystem[]): void {
    this.filteredSystems = this.selectedRiskFilter === 'all'
      ? systems
      : systems.filter(s => s.riskLevel === this.selectedRiskFilter);
  }

  toggleGuardrails(id: string, name: string): void {
    this.aiSvc.toggleGuardrails(id);
    this.notifSvc.success(`Guardrails toggled for ${name}`);
  }

  onBadgeClick(level: RiskLevel): void {
    this.setFilter(level);
    this.notifSvc.info(`Filtered to ${level} risk systems`);
  }

  trackById(_i: number, s: AiSystem): string { return s.id; }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
