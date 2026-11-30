import { Injectable, computed, inject, signal } from '@angular/core';
import { TicketApiService } from '../services/ticket-api.service.js';
import {
  Ticket,
  TicketFilterState,
  TicketStatus,
  User,
  DashboardSummary,
  ActivityTimelineEvent
} from '../models/ticket.model.js';
import { firstValueFrom } from 'rxjs';

const initialFilterState: TicketFilterState = {
  query: '',
  category: 'ALL',
  status: 'ALL',
  priority: 'ALL',
  assignedTo: 'ALL',
  sortBy: 'createdAt',
  sortOrder: 'desc'
};

@Injectable({
  providedIn: 'root'
})
export class TicketStore {
  private api = inject(TicketApiService);

  // Private Writable Signals (Encapsulated Single Source of Truth)
  private readonly _tickets = signal<Ticket[]>([]);
  private readonly _selectedTicket = signal<Ticket | null>(null);
  private readonly _users = signal<User[]>([]);
  private readonly _filterState = signal<TicketFilterState>(initialFilterState);
  private readonly _isLoading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _dashboardSummary = signal<DashboardSummary | null>(null);

  // Public Readonly State Signals
  readonly tickets = this._tickets.asReadonly();
  readonly selectedTicket = this._selectedTicket.asReadonly();
  readonly users = this._users.asReadonly();
  readonly filterState = this._filterState.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly dashboardSummary = this._dashboardSummary.asReadonly();

  // Derived Computed State (Calculated reactively from signals)
  readonly filteredTickets = computed(() => {
    const list = this._tickets();
    const filter = this._filterState();

    return list
      .filter((ticket) => {
        // Search query matching
        if (filter.query.trim()) {
          const q = filter.query.toLowerCase().trim();
          const matchTitle = ticket.title.toLowerCase().includes(q);
          const matchId = ticket.id.toLowerCase().includes(q);
          const matchDesc = ticket.description.toLowerCase().includes(q);
          if (!matchTitle && !matchId && !matchDesc) {
            return false;
          }
        }

        // Category filter
        if (filter.category !== 'ALL' && ticket.category !== filter.category) {
          return false;
        }

        // Status filter
        if (filter.status !== 'ALL' && ticket.status !== filter.status) {
          return false;
        }

        // Priority filter
        if (filter.priority !== 'ALL' && ticket.priority !== filter.priority) {
          return false;
        }

        // Assignee filter
        if (filter.assignedTo !== 'ALL' && ticket.assignedUserId !== filter.assignedTo) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const order = filter.sortOrder === 'asc' ? 1 : -1;
        const column = filter.sortBy;

        if (column === 'id') {
          return a.id.localeCompare(b.id) * order;
        }
        if (column === 'title') {
          return a.title.localeCompare(b.title) * order;
        }
        if (column === 'priority') {
          const rank: Record<string, number> = { Critical: 1, High: 2, Medium: 3, Low: 4 };
          const rankA = rank[a.priority] || 5;
          const rankB = rank[b.priority] || 5;
          return (rankA - rankB) * order;
        }
        if (column === 'status') {
          return a.status.localeCompare(b.status) * order;
        }
        if (column === 'dueDate' || column === 'due_date') {
          return (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()) * order;
        }
        // Default sort by createdAt
        return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * order;
      });
  });

  // Ticket counts by status
  readonly ticketCounts = computed(() => {
    const list = this._tickets();
    const counts = {
      total: list.length,
      open: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0
    };

    for (const t of list) {
      if (t.status === 'Open') counts.open++;
      else if (t.status === 'In Progress') counts.inProgress++;
      else if (t.status === 'Resolved') counts.resolved++;
      else if (t.status === 'Closed') counts.closed++;
    }

    return counts;
  });

  // Priority breakdown counts
  readonly priorityCounts = computed(() => {
    const list = this._tickets();
    const counts = {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0
    };

    for (const t of list) {
      if (t.priority === 'Low') counts.low++;
      else if (t.priority === 'Medium') counts.medium++;
      else if (t.priority === 'High') counts.high++;
      else if (t.priority === 'Critical') counts.critical++;
    }

    return counts;
  });

  // High Priority & Critical tickets not closed
  readonly highPriorityTickets = computed(() => {
    return this._tickets().filter(
      (t) => (t.priority === 'High' || t.priority === 'Critical') && t.status !== 'Resolved' && t.status !== 'Closed'
    );
  });

  // Overdue tickets (dueDate in past & not resolved/closed)
  readonly overdueTickets = computed(() => {
    const now = Date.now();
    return this._tickets().filter(
      (t) => new Date(t.dueDate).getTime() < now && t.status !== 'Resolved' && t.status !== 'Closed'
    );
  });

  // Top 5 recently created or updated tickets
  readonly recentTickets = computed(() => {
    return [...this._tickets()]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  });

  // Monthly summary
  readonly monthlyResolutionSummary = computed(() => {
    return [
      { month: 'Jul', resolved: 12, opened: 18 },
      { month: 'Aug', resolved: 19, opened: 22 },
      { month: 'Sep', resolved: 25, opened: 20 },
      { month: 'Oct', resolved: 31, opened: 28 },
      { month: 'Nov', resolved: 28, opened: 24 }
    ];
  });

  // Store Actions & Synchronization Methods
  async loadTickets(): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);
    try {
      const response = await firstValueFrom(this.api.getTickets());
      if (response.success) {
        this._tickets.set(response.data);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load tickets';
      this._error.set(msg);
    } finally {
      this._isLoading.set(false);
    }
  }

  async loadTicketById(id: string): Promise<Ticket | null> {
    this._isLoading.set(true);
    this._error.set(null);
    try {
      const response = await firstValueFrom(this.api.getTicketById(id));
      if (response.success && response.data) {
        this._selectedTicket.set(response.data);
        // Synchronize in list if already loaded
        this._tickets.update((list) => {
          const index = list.findIndex((t) => t.id === id);
          if (index >= 0) {
            const updated = [...list];
            updated[index] = { ...updated[index], ...response.data };
            return updated;
          }
          return [...list, response.data];
        });
        return response.data;
      }
      return null;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : `Failed to load ticket ${id}`;
      this._error.set(msg);
      return null;
    } finally {
      this._isLoading.set(false);
    }
  }

  async loadUsers(): Promise<void> {
    try {
      const response = await firstValueFrom(this.api.getUsers());
      if (response.success) {
        this._users.set(response.data);
      }
    } catch (err: unknown) {
      console.warn('Could not load users list:', err);
    }
  }

  async loadDashboardSummary(): Promise<void> {
    try {
      const response = await firstValueFrom(this.api.getDashboardSummary());
      if (response.success) {
        this._dashboardSummary.set(response.data);
      }
    } catch (err: unknown) {
      console.warn('Could not load server dashboard summary:', err);
    }
  }

  async createTicket(payload: {
    title: string;
    description: string;
    category: string;
    priority: string;
    status?: string;
    assignedUserId?: string | null;
    dueDate?: string;
  }): Promise<Ticket | null> {
    this._isLoading.set(true);
    this._error.set(null);
    try {
      const res = await firstValueFrom(this.api.createTicket(payload));
      if (res.success && res.data) {
        const assignedUser = this._users().find((u) => u.id === payload.assignedUserId) || null;
        const newTicket: Ticket = {
          ...res.data,
          assignedUser
        };
        // Immutable update
        this._tickets.update((list) => [newTicket, ...list]);
        return newTicket;
      }
      return null;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create ticket';
      this._error.set(msg);
      return null;
    } finally {
      this._isLoading.set(false);
    }
  }

  async updateTicket(id: string, payload: Partial<Ticket>): Promise<boolean> {
    this._isLoading.set(true);
    this._error.set(null);
    try {
      const res = await firstValueFrom(this.api.updateTicket(id, payload));
      if (res.success) {
        const now = new Date().toISOString();
        const assignedUser = payload.assignedUserId
          ? this._users().find((u) => u.id === payload.assignedUserId) || null
          : null;

        // Immutable update for list
        this._tickets.update((list) =>
          list.map((t) => (t.id === id ? { ...t, ...payload, assignedUser, updatedAt: now } : t))
        );

        // Immutable update for selected ticket
        const sel = this._selectedTicket();
        if (sel && sel.id === id) {
          const updateEvent: ActivityTimelineEvent = {
            id: `act_${Date.now()}`,
            ticketId: id,
            type: 'UPDATED',
            details: 'Ticket details updated',
            createdAt: now
          };
          this._selectedTicket.set({
            ...sel,
            ...payload,
            assignedUser,
            updatedAt: now,
            timeline: [updateEvent, ...(sel.timeline || [])]
          });
        }
        return true;
      }
      return false;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update ticket';
      this._error.set(msg);
      return false;
    } finally {
      this._isLoading.set(false);
    }
  }

  async updateStatus(id: string, status: string): Promise<boolean> {
    try {
      const res = await firstValueFrom(this.api.updateStatus(id, status));
      if (res.success) {
        const now = res.data?.updatedAt || new Date().toISOString();
        const newStatus = status as TicketStatus;

        // Immutable list update
        this._tickets.update((list) =>
          list.map((t) => (t.id === id ? { ...t, status: newStatus, updatedAt: now } : t))
        );

        // Immutable selected ticket update
        const sel = this._selectedTicket();
        if (sel && sel.id === id) {
          const statusEvent: ActivityTimelineEvent = {
            id: `act_${Date.now()}`,
            ticketId: id,
            type: 'STATUS_CHANGED',
            details: `Status changed to ${status}`,
            createdAt: now
          };
          this._selectedTicket.set({
            ...sel,
            status: newStatus,
            updatedAt: now,
            timeline: [statusEvent, ...(sel.timeline || [])]
          });
        }
        return true;
      }
      return false;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update status';
      this._error.set(msg);
      return false;
    }
  }

  async updateAssignment(id: string, assignedUserId: string | null): Promise<boolean> {
    try {
      const res = await firstValueFrom(this.api.updateAssignment(id, assignedUserId));
      if (res.success) {
        const now = res.data?.updatedAt || new Date().toISOString();
        const user = assignedUserId ? this._users().find((u) => u.id === assignedUserId) || null : null;

        this._tickets.update((list) =>
          list.map((t) => (t.id === id ? { ...t, assignedUserId, assignedUser: user, updatedAt: now } : t))
        );

        const sel = this._selectedTicket();
        if (sel && sel.id === id) {
          const assignEvent: ActivityTimelineEvent = {
            id: `act_${Date.now()}`,
            ticketId: id,
            type: 'ASSIGNMENT_CHANGED',
            details: `Ticket assigned to ${user?.name || 'Unassigned'}`,
            createdAt: now
          };
          this._selectedTicket.set({
            ...sel,
            assignedUserId,
            assignedUser: user,
            updatedAt: now,
            timeline: [assignEvent, ...(sel.timeline || [])]
          });
        }
        return true;
      }
      return false;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update assignment';
      this._error.set(msg);
      return false;
    }
  }

  async addComment(ticketId: string, content: string, authorId: string = 'usr_1'): Promise<boolean> {
    try {
      const res = await firstValueFrom(this.api.addComment(ticketId, { content, authorId }));
      if (res.success && res.data) {
        const newComment = res.data;
        const now = newComment.createdAt;

        // Synchronize in selected ticket
        const sel = this._selectedTicket();
        if (sel && sel.id === ticketId) {
          const commentEvent: ActivityTimelineEvent = {
            id: `act_${Date.now()}`,
            ticketId,
            type: 'COMMENT_ADDED',
            details: `${newComment.author?.name || 'Agent'} added a comment`,
            createdAt: now
          };
          this._selectedTicket.set({
            ...sel,
            updatedAt: now,
            comments: [...(sel.comments || []), newComment],
            timeline: [commentEvent, ...(sel.timeline || [])]
          });
        }

        // Synchronize updatedAt in tickets list
        this._tickets.update((list) =>
          list.map((t) => (t.id === ticketId ? { ...t, updatedAt: now } : t))
        );
        return true;
      }
      return false;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add comment';
      this._error.set(msg);
      return false;
    }
  }

  async deleteTicket(id: string): Promise<boolean> {
    try {
      const res = await firstValueFrom(this.api.deleteTicket(id));
      if (res.success) {
        // Immutable delete from list
        this._tickets.update((list) => list.filter((t) => t.id !== id));
        if (this._selectedTicket()?.id === id) {
          this._selectedTicket.set(null);
        }
        return true;
      }
      return false;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : `Failed to delete ticket ${id}`;
      this._error.set(msg);
      return false;
    }
  }

  // Persistent Filter Mutators
  setFilter(changes: Partial<TicketFilterState>): void {
    this._filterState.update((current) => ({ ...current, ...changes }));
  }

  resetFilter(): void {
    this._filterState.set(initialFilterState);
  }

  clearError(): void {
    this._error.set(null);
  }
}
