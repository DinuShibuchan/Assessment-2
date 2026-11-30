import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketStore } from '../../store/ticket.store.js';
import { TicketFiltersBarComponent } from '../../components/organisms/ticket-filters-bar.component.js';
import { TicketTableComponent } from '../../components/organisms/ticket-table.component.js';
import { ButtonComponent } from '../../components/atoms/button.component.js';
import { SpinnerComponent } from '../../components/atoms/spinner.component.js';
import { TicketFilterState } from '../../models/ticket.model.js';

@Component({
  selector: 'app-ticket-list-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    TicketFiltersBarComponent,
    TicketTableComponent,
    ButtonComponent,
    SpinnerComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ticket-list-page">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Support Ticket Inventory</h1>
          <p class="page-subtitle">
            Showing {{ store.filteredTickets().length }} of {{ store.tickets().length }} tracked incidents
          </p>
        </div>
        <div class="header-actions">
          <a routerLink="/tickets/create">
            <app-button variant="ai" size="md">
              ➕ Create Ticket
            </app-button>
          </a>
        </div>
      </div>

      <!-- Loading State -->
      @if (store.isLoading() && store.tickets().length === 0) {
        <div class="loading-state">
          <app-spinner size="lg" label="Loading tickets..." />
          <p>Fetching active tickets from persistent database...</p>
        </div>
      }

      <!-- Error State -->
      @if (store.error()) {
        <div class="error-banner">
          <span>⚠️ {{ store.error() }}</span>
          <app-button variant="ghost" size="sm" (clicked)="store.loadTickets()">Retry</app-button>
        </div>
      }

      <!-- Filters Organism -->
      <app-ticket-filters-bar
        [filters]="store.filterState()"
        [users]="store.users()"
        (filterChanged)="onFilterChange($event)"
        (resetFilters)="store.resetFilter()"
      />

      <!-- Tickets Data Table Organism -->
      <app-ticket-table
        [tickets]="store.filteredTickets()"
        [currentSortBy]="store.filterState().sortBy"
        [currentSortOrder]="store.filterState().sortOrder"
        (sortChanged)="onSortChange($event)"
        (deleteTicket)="onDeleteTicket($event)"
      />
    </div>
  `,
  styles: [`
    .ticket-list-page {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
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

    .loading-state {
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
  `]
})
export class TicketListPageComponent implements OnInit {
  store = inject(TicketStore);

  ngOnInit(): void {
    if (this.store.tickets().length === 0) {
      this.store.loadTickets();
      this.store.loadUsers();
    }
  }

  onFilterChange(changes: Partial<TicketFilterState>): void {
    this.store.setFilter(changes);
  }

  onSortChange(sort: { sortBy: string; sortOrder: 'asc' | 'desc' }): void {
    this.store.setFilter({
      sortBy: sort.sortBy,
      sortOrder: sort.sortOrder
    });
  }

  onDeleteTicket(id: string): void {
    if (confirm(`Are you sure you want to permanently delete ticket ${id}?`)) {
      this.store.deleteTicket(id);
    }
  }
}
