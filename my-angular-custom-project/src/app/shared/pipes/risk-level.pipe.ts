// ── RiskLevelPipe ─────────────────────────────────────────────────────────────
// Demonstrates: custom pure Pipe, @Pipe decorator, transform() method

import { Pipe, PipeTransform } from '@angular/core';
import { RiskLevel } from '../../core/models/ai-system.model';

@Pipe({
  name: 'riskLevel',
  standalone: true,
  pure: true,       // only re-runs when input reference changes (default, best for perf)
})
export class RiskLevelPipe implements PipeTransform {
  transform(value: RiskLevel | string): string {
    const labels: Record<string, string> = {
      'high':          '🔴 High Risk',
      'limited':       '🟡 Limited Risk',
      'minimal':       '🟢 Minimal Risk',
      'unacceptable':  '⛔ Unacceptable Risk',
    };
    return labels[value] ?? value;
  }
}
