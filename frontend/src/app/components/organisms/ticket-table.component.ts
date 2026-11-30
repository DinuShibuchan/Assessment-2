import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BadgeComponent } from '../atoms/badge.component.js';
import { UserBadgeComponent } from '../molecules/user-badge.component.js';
import { Ticket } from '../../models/ticket.model.js';

@Component({
  selector: 'app-ticket-table',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, BadgeComponent, UserBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="table-container">
      <table class="tickets-table">
        <thead>
          <tr>
            <th class="th-sortable" (click)="sort('id')">
              ID
              @if (currentSortBy() === 'id') {
                <span class="sort-icon">{{ currentSortOrder() === 'asc' ? '▲' : '▼' }}</span>
              }
            </th>
            <th class="th-sortable" (click)="sort('title')">
              Title
              @if (currentSortBy() === 'title') {
                <span class="sort-icon">{{ currentSortOrder() === 'asc' ? '▲' : '▼' }}</span>
              }
            </th>
            <th>Category</th>
            <th class="th-sortable" (click)="sort('priority')">
              Priority
              @if (currentSortBy() === 'priority') {
                <span class="sort-icon">{{ currentSortOrder() === 'asc' ? '▲' : '▼' }}</span>
              }
            </th>
            <th class="th-sortable" (click)="sort('status')">
              Status
              @if (currentSortBy() === 'status') {
                <span class="sort-icon">{{ currentSortOrder() === 'asc' ? '▲' : '▼' }}</span>
              }
            </th>
            <th>Assignee</th>
            <th class="th-sortable" (click)="sort('dueDate')">
              Due Date
              @if (currentSortBy() === 'dueDate' || currentSortBy() === 'due_date') {
                <span class="sort-icon">{{ currentSortOrder() === 'asc' ? '▲' : '▼' }}</span>
              }
            </th>
            <th class="th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (ticket of tickets(); track ticket.id) {
            <tr class="ticket-row">
              <td class="td-id">
                <a [routerLink]="['/tickets', ticket.id]" class="ticket-id-link">
                  {{ ticket.id }}
                </a>
              </td>
              <td class="td-title">
                <a [routerLink]="['/tickets', ticket.id]" class="ticket-title-link">
                  {{ ticket.title }}
                </a>
              </td>
              <td class="td-category">
                <span class="category-pill">{{ ticket.category }}</span>
              </td>
              <td class="td-priority">
                <app-badge [variant]="ticket.priority">{{ ticket.priority }}</app-badge>
              </td>
              <td class="td-status">
                <app-badge [variant]="ticket.status">{{ ticket.status }}</app-badge>
              </td>
              <td class="td-assignee">
                <app-user-badge [user]="ticket.assignedUser" />
              </td>
              <td class="td-due" [class.is-overdue]="isOverdue(ticket.dueDate, ticket.status)">
                {{ ticket.dueDate | date:'MMM d, y' }}
                @if (isOverdue(ticket.dueDate, ticket.status)) {
                  <span class="overdue-tag">Overdue</span>
                }
              </td>
              <td class="td-actions">
                <div class="actions-group">
                  <a [routerLink]="['/tickets', ticket.id]" class="action-btn" title="View Details">
                    👁️
                  </a>
                  <a [routerLink]="['/tickets', ticket.id, 'edit']" class="action-btn" title="Edit Ticket">
                    ✏️
                  </a>
                  <button
                    type="button"
                    class="action-btn btn-del"
                    title="Delete Ticket"
                    (click)="deleteTicket.emit(ticket.id)"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          } @empty {
            <tr>
              <td colspan="8" class="td-empty">
                <div class="empty-state">
                  <span class="empty-icon">📭</span>
                  <p class="empty-title">No tickets match your criteria</p>
                  <p class="empty-subtitle">Try adjusting your search keywords or clearing your active filters.</p>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .table-container {
      width: 100%;
      overflow-x: auto;
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }
    .tickets-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.875rem;
    }
    thead {
      background-color: rgba(255, 255, 255, 0.02);
      border-bottom: 1px solid var(--border-subtle);
    }
    th {
      padding: 0.85rem 1rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }
    .th-sortable {
      cursor: pointer;
      user-select: none;
    }
    .th-sortable:hover {
      color: var(--text-main);
    }
    .sort-icon {
      margin-left: 0.25rem;
      font-size: 0.65rem;
      color: var(--primary);
    }
    .th-actions {
      text-align: right;
    }

    .ticket-row {
      border-bottom: 1px solid var(--border-subtle);
      transition: background-color 0.15s ease;
    }
    .ticket-row:hover {
      background-color: var(--bg-card-hover);
    }
    td {
      padding: 0.875rem 1rem;
      vertical-align: middle;
    }
    .td-id {
      font-family: monospace;
      font-weight: 600;
      white-space: nowrap;
    }
    .ticket-id-link {
      color: var(--primary);
    }
    .ticket-id-link:hover {
      text-decoration: underline;
    }

    .td-title {
      max-width: 320px;
    }
    .ticket-title-link {
      color: var(--text-main);
      font-weight: 500;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      line-height: 1.35;
    }
    .ticket-title-link:hover {
      color: var(--primary);
    }

    .category-pill {
      font-size: 0.75rem;
      color: var(--text-muted);
      background-color: rgba(255, 255, 255, 0.04);
      padding: 0.2rem 0.5rem;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(255, 255, 255, 0.06);
    }

    .td-due {
      white-space: nowrap;
      font-size: 0.8125rem;
      color: var(--text-muted);
    }
    .td-due.is-overdue {
      color: var(--danger);
      font-weight: 600;
    }
    .overdue-tag {
      font-size: 0.625rem;
      background: rgba(248, 113, 113, 0.15);
      color: var(--danger);
      padding: 0.1rem 0.35rem;
      border-radius: 4px;
      margin-left: 0.35rem;
      text-transform: uppercase;
    }

    .actions-group {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0.35rem;
    }
    .action-btn {
      background: none;
      border: none;
      padding: 0.3rem 0.45rem;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: 0.875rem;
      color: var(--text-dim);
      transition: all 0.15s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .action-btn:hover {
      background-color: rgba(255, 255, 255, 0.08);
      color: var(--text-main);
    }
    .action-btn.btn-del:hover {
      background-color: rgba(239, 68, 68, 0.15);
      color: var(--danger);
    }

    .td-empty {
      text-align: center;
      padding: 3rem 1.5rem;
    }
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }
    .empty-icon {
      font-size: 2.5rem;
    }
    .empty-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .empty-subtitle {
      font-size: 0.875rem;
      color: var(--text-dim);
    }
  `]
})
export class TicketTableComponent {
  tickets = input.required<Ticket[]>();
  currentSortBy = input<string>('createdAt');
  currentSortOrder = input<'asc' | 'desc'>('desc');
  sortChanged = output<{ sortBy: string; sortOrder: 'asc' | 'desc' }>();
  deleteTicket = output<string>();

  sort(column: string): void {
    const isCurrent = this.currentSortBy() === column;
    const newOrder = isCurrent && this.currentSortOrder() === 'asc' ? 'desc' : 'asc';
    this.sortChanged.emit({ sortBy: column, sortOrder: newOrder });
  }

  isOverdue(dueDate: string, status: string): boolean {
    if (status === 'Resolved' || status === 'Closed') {
      return false;
    }
    return new Date(dueDate).getTime() < Date.now();
  }
}
