import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchInputComponent } from '../molecules/search-input.component.js';
import { ButtonComponent } from '../atoms/button.component.js';
import { TicketFilterState, User } from '../../models/ticket.model.js';

@Component({
  selector: 'app-ticket-filters-bar',
  standalone: true,
  imports: [CommonModule, SearchInputComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filters-bar">
      <div class="search-cell">
        <app-search-input
          [value]="filters().query"
          (searchChanged)="onQueryChange($event)"
        />
      </div>

      <div class="dropdowns-row">
        <!-- Category Filter -->
        <div class="select-wrap">
          <label class="select-label" for="category-select">Category</label>
          <select
            id="category-select"
            class="filter-select"
            [value]="filters().category"
            (change)="onCategoryChange($event)"
          >
            <option value="ALL">All Categories</option>
            <option value="Technical Issue">Technical Issue</option>
            <option value="Bug Report">Bug Report</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Account Issue">Account Issue</option>
            <option value="General Support">General Support</option>
          </select>
        </div>

        <!-- Status Filter -->
        <div class="select-wrap">
          <label class="select-label" for="status-select">Status</label>
          <select
            id="status-select"
            class="filter-select"
            [value]="filters().status"
            (change)="onStatusChange($event)"
          >
            <option value="ALL">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <!-- Priority Filter -->
        <div class="select-wrap">
          <label class="select-label" for="priority-select">Priority</label>
          <select
            id="priority-select"
            class="filter-select"
            [value]="filters().priority"
            (change)="onPriorityChange($event)"
          >
            <option value="ALL">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <!-- Assigned To Filter -->
        <div class="select-wrap">
          <label class="select-label" for="assignee-select">Assignee</label>
          <select
            id="assignee-select"
            class="filter-select"
            [value]="filters().assignedTo"
            (change)="onAssigneeChange($event)"
          >
            <option value="ALL">All Assignees</option>
            @for (u of users(); track u.id) {
              <option [value]="u.id">{{ u.name }}</option>
            }
          </select>
        </div>

        <!-- Reset Button -->
        <div class="reset-cell">
          <app-button variant="ghost" size="sm" (clicked)="resetFilters.emit()">
            Reset Filters
          </app-button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters-bar {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      padding: 1.125rem;
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      margin-bottom: 1.25rem;
    }
    @media (min-width: 900px) {
      .filters-bar {
        flex-direction: row;
        align-items: flex-end;
      }
      .search-cell {
        flex: 1.5;
      }
      .dropdowns-row {
        flex: 3;
        display: flex;
        align-items: flex-end;
        gap: 0.65rem;
        flex-wrap: wrap;
      }
    }
    .select-wrap {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      min-width: 130px;
      flex: 1;
    }
    .select-label {
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .filter-select {
      width: 100%;
      padding: 0.45rem 0.65rem;
      background-color: var(--bg-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      color: var(--text-main);
      font-size: 0.8125rem;
      outline: none;
      cursor: pointer;
    }
    .filter-select:focus {
      border-color: var(--border-focus);
    }
    .reset-cell {
      display: flex;
      align-items: center;
      padding-top: 1.25rem;
    }
  `]
})
export class TicketFiltersBarComponent {
  filters = input.required<TicketFilterState>();
  users = input<User[]>([]);
  filterChanged = output<Partial<TicketFilterState>>();
  resetFilters = output<void>();

  onQueryChange(query: string): void {
    this.filterChanged.emit({ query });
  }

  onCategoryChange(e: Event): void {
    const category = (e.target as HTMLSelectElement).value;
    this.filterChanged.emit({ category });
  }

  onStatusChange(e: Event): void {
    const status = (e.target as HTMLSelectElement).value;
    this.filterChanged.emit({ status });
  }

  onPriorityChange(e: Event): void {
    const priority = (e.target as HTMLSelectElement).value;
    this.filterChanged.emit({ priority });
  }

  onAssigneeChange(e: Event): void {
    const assignedTo = (e.target as HTMLSelectElement).value;
    this.filterChanged.emit({ assignedTo });
  }
}
