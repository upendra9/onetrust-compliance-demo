// ── DashboardComponent ────────────────────────────────────────────────────────
// Demonstrates: async pipe, ChangeDetectionStrategy.OnPush, combineLatest,
//               ngOnInit/ngOnDestroy with takeUntil, trackBy

import {
  Component, OnInit, OnDestroy, ChangeDetectionStrategy, inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, combineLatest, takeUntil, map } from 'rxjs';

import { ConsentService }      from '../../core/services/consent.service';
import { AiGovernanceService } from '../../core/services/ai-governance.service';
import { DsrService }          from '../../core/services/dsr.service';
import { NotificationService } from '../../core/services/notification.service';
import { ApiModeService }      from '../../core/services/api-mode.service';
import { RiskBadgeComponent }  from '../../shared/components/risk-badge/risk-badge.component';
import { AiSystem }            from '../../core/models/ai-system.model';

interface StatCard { label: string; value: number | string; color: string; route: string; }

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, RiskBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,   // only re-render on input/observable changes
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  private consentSvc    = inject(ConsentService);
  private aiSvc         = inject(AiGovernanceService);
  private dsrSvc        = inject(DsrService);
  private notifSvc      = inject(NotificationService);
  readonly apiMode      = inject(ApiModeService);

  // takeUntil pattern — unsubscribes all streams on component destroy
  private destroy$ = new Subject<void>();

  // Async pipe handles subscribe/unsubscribe in template
  riskSummary$    = this.aiSvc.riskSummary$;
  activeConsent$  = this.consentSvc.activeCount$;
  requests$       = this.dsrSvc.requests$;
  highRisk$       = this.aiSvc.highRiskSystems$;
  coverage$       = this.aiSvc.guardrailCoverage$;

  stats: StatCard[] = [];

  ngOnInit(): void {
    // Load all services so dashboard stats are populated regardless of entry page
    this.aiSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe();
    this.consentSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe();
    this.dsrSvc.loadFromApi().pipe(takeUntil(this.destroy$)).subscribe();

    // combineLatest — emits when ANY source emits, gives latest from all
    combineLatest([
      this.consentSvc.activeCount$,
      this.aiSvc.riskSummary$,
      this.dsrSvc.requests$,
      this.aiSvc.guardrailCoverage$,
    ]).pipe(
      takeUntil(this.destroy$),           // auto-unsubscribe on destroy
      map(([activeConsent, risk, dsrs, coverage]) => [
        { label: 'Active Consents',    value: activeConsent,  color: '#00a651', route: '/consent'       },
        { label: 'AI Systems',         value: risk.total,     color: '#3182ce', route: '/ai-governance' },
        { label: 'High Risk Systems',  value: risk.high,      color: '#e53e3e', route: '/ai-governance' },
        { label: 'Open DSRs',          value: dsrs.filter(d => d.status !== 'completed' && d.status !== 'rejected').length, color: '#d97706', route: '/dsr' },
        { label: 'Guardrail Coverage', value: `${coverage}%`, color: '#805ad5', route: '/ai-governance' },
      ] as StatCard[])
    ).subscribe(cards => (this.stats = cards));

    this.notifSvc.info('Dashboard loaded — prototype ready');
  }

  ngOnDestroy(): void {
    this.destroy$.next();    // triggers takeUntil
    this.destroy$.complete();
  }

  // trackBy — prevents DOM re-creation on every change detection cycle
  trackByLabel(_i: number, card: StatCard): string { return card.label; }
  trackBySystemId(_i: number, s: AiSystem): string { return s.id; }

  onBadgeClick(systemName: string): void {
    this.notifSvc.info(`Viewing risk for: ${systemName}`);
  }
}
