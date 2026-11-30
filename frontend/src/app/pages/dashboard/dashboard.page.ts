import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketStore } from '../../store/ticket.store.js';
import { MetricsGridComponent } from '../../components/organisms/metrics-grid.component.js';
import { BadgeComponent } from '../../components/atoms/badge.component.js';
import { ButtonComponent } from '../../components/atoms/button.component.js';
import { SpinnerComponent } from '../../components/atoms/spinner.component.js';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    DatePipe,
    MetricsGridComponent,
    BadgeComponent,
    ButtonComponent,
    SpinnerComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard-page">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Operations & Support Dashboard</h1>
          <p class="page-subtitle">Real-time incident monitoring, AI triage telemetry, and team SLAs</p>
        </div>
        <div class="header-actions">
          <a routerLink="/tickets/create">
            <app-button variant="ai" size="md">
              ✨ Report New Issue
            </app-button>
          </a>
        </div>
      </div>

      <!-- Loading State -->
      @if (store.isLoading() && store.tickets().length === 0) {
        <div class="loading-wrap">
          <app-spinner size="lg" label="Loading dashboard metrics..." />
          <p>Synchronizing operational metrics with central TicketStore...</p>
        </div>
      }

      <!-- Error State -->
      @if (store.error()) {
        <div class="error-banner">
          <span>⚠️ {{ store.error() }}</span>
          <app-button variant="ghost" size="sm" (clicked)="store.loadTickets()">Retry</app-button>
        </div>
      }

      <!-- Main Operational Metrics Grid -->
      <app-metrics-grid
        [total]="store.ticketCounts().total"
        [openCount]="store.ticketCounts().open"
        [inProgressCount]="store.ticketCounts().inProgress"
        [resolvedCount]="store.ticketCounts().resolved"
        [highPriorityCount]="store.highPriorityTickets().length"
        [overdueCount]="store.overdueTickets().length"
      />

      <!-- Two-Column Operational Section -->
      <div class="dashboard-grid-2">
        <!-- Left: Overdue & High Priority Watchlist -->
        <div class="panel-card">
          <div class="panel-header">
            <h2 class="panel-title">🚨 High Priority & Overdue Incidents</h2>
            <span class="panel-tag">{{ store.highPriorityTickets().length }} Requiring Attention</span>
          </div>

          @if (store.highPriorityTickets().length > 0) {
            <div class="watchlist-list">
              @for (t of store.highPriorityTickets(); track t.id) {
                <div class="watchlist-item">
                  <div class="item-main">
                    <div class="item-meta">
                      <span class="item-id">{{ t.id }}</span>
                      <app-badge [variant]="t.priority">{{ t.priority }}</app-badge>
                      <app-badge [variant]="t.status">{{ t.status }}</app-badge>
                    </div>
                    <a [routerLink]="['/tickets', t.id]" class="item-title">{{ t.title }}</a>
                  </div>
                  <div class="item-footer">
                    <span class="item-due" [class.is-past]="isPastDue(t.dueDate)">
                      Due: {{ t.dueDate | date:'MMM d, y' }}
                    </span>
                    <a [routerLink]="['/tickets', t.id]" class="view-link">View Details →</a>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="panel-empty">
              <span>🎉 All critical incidents resolved! Zero overdue items.</span>
            </div>
          }
        </div>

        <!-- Right: Priority Distribution & Monthly Resolution Summary -->
        <div class="panel-card">
          <div class="panel-header">
            <h2 class="panel-title">📊 Priority Distribution</h2>
          </div>

          <div class="priority-breakdown">
            <div class="priority-bar-row">
              <span class="pri-label">Critical</span>
              <div class="bar-track">
                <div
                  class="bar-fill bar-critical"
                  [style.width.%]="getPercent(store.priorityCounts().critical)"
                ></div>
              </div>
              <span class="pri-count">{{ store.priorityCounts().critical }}</span>
            </div>

            <div class="priority-bar-row">
              <span class="pri-label">High</span>
              <div class="bar-track">
                <div
                  class="bar-fill bar-high"
                  [style.width.%]="getPercent(store.priorityCounts().high)"
                ></div>
              </div>
              <span class="pri-count">{{ store.priorityCounts().high }}</span>
            </div>

            <div class="priority-bar-row">
              <span class="pri-label">Medium</span>
              <div class="bar-track">
                <div
                  class="bar-fill bar-medium"
                  [style.width.%]="getPercent(store.priorityCounts().medium)"
                ></div>
              </div>
              <span class="pri-count">{{ store.priorityCounts().medium }}</span>
            </div>

            <div class="priority-bar-row">
              <span class="pri-label">Low</span>
              <div class="bar-track">
                <div
                  class="bar-fill bar-low"
                  [style.width.%]="getPercent(store.priorityCounts().low)"
                ></div>
              </div>
              <span class="pri-count">{{ store.priorityCounts().low }}</span>
            </div>
          </div>

          <!-- Monthly Resolution Summary -->
          <div class="monthly-summary-wrap">
            <h3 class="monthly-title">Monthly Resolution Velocity</h3>
            <div class="monthly-chart-grid">
              @for (m of store.monthlyResolutionSummary(); track m.month) {
                <div class="monthly-col">
                  <div class="col-bars">
                    <div class="col-bar bar-opened" [style.height.px]="m.opened * 2" title="Opened: {{ m.opened }}"></div>
                    <div class="col-bar bar-resolved" [style.height.px]="m.resolved * 2" title="Resolved: {{ m.resolved }}"></div>
                  </div>
                  <span class="col-month">{{ m.month }}</span>
                </div>
              }
            </div>
            <div class="chart-legend">
              <span class="legend-item"><span class="legend-dot dot-opened"></span> Opened</span>
              <span class="legend-item"><span class="legend-dot dot-resolved"></span> Resolved</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Tickets Section -->
      <div class="recent-section">
        <div class="recent-header">
          <h2 class="panel-title">🕒 Recently Updated Tickets</h2>
          <a routerLink="/tickets" class="view-all-link">View All Tickets →</a>
        </div>

        <div class="recent-table-card">
          <table class="recent-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              @for (t of store.recentTickets(); track t.id) {
                <tr>
                  <td><a [routerLink]="['/tickets', t.id]" class="table-id">{{ t.id }}</a></td>
                  <td><a [routerLink]="['/tickets', t.id]" class="table-title">{{ t.title }}</a></td>
                  <td><span class="cat-pill">{{ t.category }}</span></td>
                  <td><app-badge [variant]="t.priority">{{ t.priority }}</app-badge></td>
                  <td><app-badge [variant]="t.status">{{ t.status }}</app-badge></td>
                  <td class="table-time">{{ t.updatedAt | date:'short' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .page-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-main);
    }
    .page-subtitle {
      font-size: 0.875rem;
      color: var(--text-muted);
    }

    .loading-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 3rem 1rem;
      color: var(--text-dim);
    }
    .error-banner {
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: var(--radius-sm);
      padding: 0.75rem 1rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: var(--danger);
    }

    .dashboard-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem;
    }
    @media (max-width: 900px) {
      .dashboard-grid-2 {
        grid-template-columns: 1fr;
      }
    }

    .panel-card {
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 0.75rem;
    }
    .panel-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-main);
    }
    .panel-tag {
      font-size: 0.75rem;
      color: var(--warning);
      background: rgba(251, 191, 36, 0.12);
      padding: 0.2rem 0.5rem;
      border-radius: 9999px;
    }

    .watchlist-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .watchlist-item {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      padding: 0.85rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .item-meta {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.25rem;
    }
    .item-id {
      font-family: monospace;
      font-size: 0.75rem;
      color: var(--text-dim);
    }
    .item-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .item-title:hover {
      color: var(--primary);
    }
    .item-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.75rem;
    }
    .item-due.is-past {
      color: var(--danger);
      font-weight: 600;
    }
    .view-link {
      color: var(--primary);
      font-weight: 500;
    }

    .priority-breakdown {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .priority-bar-row {
      display: grid;
      grid-template-columns: 70px 1fr 30px;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.8125rem;
    }
    .pri-label {
      color: var(--text-muted);
    }
    .bar-track {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 9999px;
      height: 8px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      border-radius: 9999px;
      transition: width 0.4s ease;
    }
    .bar-critical { background-color: var(--danger); }
    .bar-high { background-color: var(--warning); }
    .bar-medium { background-color: #eab308; }
    .bar-low { background-color: var(--text-dim); }
    .pri-count {
      text-align: right;
      font-weight: 600;
      color: var(--text-main);
    }

    .monthly-summary-wrap {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-subtle);
    }
    .monthly-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 0.75rem;
    }
    .monthly-chart-grid {
      display: flex;
      align-items: flex-end;
      justify-content: space-around;
      height: 80px;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .monthly-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
    }
    .col-bars {
      display: flex;
      align-items: flex-end;
      gap: 4px;
    }
    .col-bar {
      width: 10px;
      border-radius: 2px 2px 0 0;
    }
    .bar-opened { background: rgba(56, 189, 248, 0.5); }
    .bar-resolved { background: var(--success); }
    .col-month {
      font-size: 0.6875rem;
      color: var(--text-dim);
    }
    .chart-legend {
      display: flex;
      justify-content: center;
      gap: 1rem;
      margin-top: 0.5rem;
      font-size: 0.6875rem;
      color: var(--text-dim);
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }
    .legend-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }
    .dot-opened { background: rgba(56, 189, 248, 0.7); }
    .dot-resolved { background: var(--success); }

    .recent-section {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .recent-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .view-all-link {
      font-size: 0.8125rem;
      color: var(--primary);
      font-weight: 500;
    }
    .recent-table-card {
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow-x: auto;
    }
    .recent-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.8125rem;
    }
    .recent-table th {
      padding: 0.75rem 1rem;
      text-align: left;
      font-size: 0.6875rem;
      text-transform: uppercase;
      color: var(--text-dim);
      border-bottom: 1px solid var(--border-subtle);
    }
    .recent-table td {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .table-id {
      font-family: monospace;
      color: var(--primary);
    }
    .table-title {
      color: var(--text-main);
      font-weight: 500;
    }
    .table-title:hover {
      color: var(--primary);
    }
    .cat-pill {
      font-size: 0.6875rem;
      color: var(--text-muted);
      background: rgba(255, 255, 255, 0.05);
      padding: 0.15rem 0.4rem;
      border-radius: 4px;
    }
    .table-time {
      color: var(--text-dim);
      font-size: 0.75rem;
    }
    .panel-empty {
      padding: 2rem;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.875rem;
    }
  `]
})
export class DashboardPageComponent implements OnInit {
  store = inject(TicketStore);

  ngOnInit(): void {
    if (this.store.tickets().length === 0) {
      this.store.loadTickets();
      this.store.loadUsers();
    }
  }

  getPercent(count: number): number {
    const total = this.store.ticketCounts().total;
    if (total === 0) return 0;
    return Math.min(100, Math.round((count / total) * 100));
  }

  isPastDue(dueDate: string): boolean {
    return new Date(dueDate).getTime() < Date.now();
  }
}
