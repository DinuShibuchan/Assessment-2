import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatCardComponent } from '../molecules/stat-card.component.js';

@Component({
  selector: 'app-metrics-grid',
  standalone: true,
  imports: [CommonModule, StatCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="metrics-grid">
      <app-stat-card
        title="Total Tickets"
        [value]="total()"
        subtitle="All reported support cases"
        icon="📋"
        accent="primary"
      />
      <app-stat-card
        title="Open"
        [value]="openCount()"
        subtitle="Awaiting triage or action"
        icon="⏳"
        accent="primary"
      />
      <app-stat-card
        title="In Progress"
        [value]="inProgressCount()"
        subtitle="Actively being worked"
        icon="⚡"
        accent="purple"
      />
      <app-stat-card
        title="Resolved"
        [value]="resolvedCount()"
        subtitle="Fixed and verified"
        icon="✅"
        accent="success"
      />
      <app-stat-card
        title="High Priority"
        [value]="highPriorityCount()"
        subtitle="Critical or High urgency"
        icon="🔥"
        accent="warning"
      />
      <app-stat-card
        title="Overdue"
        [value]="overdueCount()"
        subtitle="Past target SLA resolution"
        icon="⚠️"
        accent="danger"
      />
    </div>
  `,
  styles: [`
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
  `]
})
export class MetricsGridComponent {
  total = input<number>(0);
  openCount = input<number>(0);
  inProgressCount = input<number>(0);
  resolvedCount = input<number>(0);
  highPriorityCount = input<number>(0);
  overdueCount = input<number>(0);
}
