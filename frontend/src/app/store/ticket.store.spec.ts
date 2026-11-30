import { TestBed } from '@angular/core/testing';
import { TicketStore } from './ticket.store.js';
import { TicketApiService } from '../services/ticket-api.service.js';
import { of } from 'rxjs';
import { DashboardSummary, Ticket } from '../models/ticket.model.js';

describe('TicketStore State Management', () => {
  let store: TicketStore;
  let apiMock: Partial<TicketApiService>;

  const mockTickets: Ticket[] = [
    {
      id: 'TCK-1001',
      title: 'Payment Gateway Connection Timeout',
      description: 'Experiencing 504 gateway timeout on EU cluster.',
      category: 'Technical Issue',
      priority: 'Critical',
      status: 'Open',
      assignedUserId: 'usr_1',
      createdAt: '2026-11-20T10:00:00.000Z',
      updatedAt: '2026-11-20T10:00:00.000Z',
      dueDate: '2026-11-25T10:00:00.000Z' // Overdue
    },
    {
      id: 'TCK-1002',
      title: 'Navigation drawer close glitch',
      description: 'Safari iOS closes drawer prematurely.',
      category: 'Bug Report',
      priority: 'Low',
      status: 'Resolved',
      assignedUserId: 'usr_2',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-29T10:00:00.000Z',
      dueDate: '2026-12-05T10:00:00.000Z'
    }
  ];

  beforeEach(() => {
    apiMock = {
      getTickets: () => of({ success: true, data: mockTickets }),
      getTicketById: (id: string) => of({ success: true, data: mockTickets.find(t => t.id === id) || mockTickets[0] }),
      createTicket: () => of({ success: true, data: mockTickets[0] }),
      updateTicket: () => of({ success: true, data: mockTickets[0] }),
      deleteTicket: () => of({ success: true, data: undefined }),
      updateStatus: (id: string, status: string) => of({ success: true, data: { status, updatedAt: '2026-11-30T10:00:00.000Z' } }),
      updateAssignment: (id: string, assignedUserId: string | null) => of({ success: true, data: { assignedUserId, updatedAt: '2026-11-30T10:00:00.000Z' } }),
      addComment: () => of({ success: true, data: { id: 'cmt_1', ticketId: 'TCK-1001', authorId: 'usr_1', content: 'test', createdAt: '2026-11-30T10:00:00.000Z' } }),
      getDashboardSummary: () => of({ success: true, data: { total: 2, statusCounts: { open: 1, inProgress: 0, resolved: 1, closed: 0 }, priorityCounts: { low: 1, medium: 0, high: 0, critical: 1 }, highPriorityTickets: [], overdueTickets: [], recentTickets: [], monthlySummary: [] } as DashboardSummary }),
      getUsers: () => of({ success: true, data: [] })
    } as unknown as TicketApiService;

    TestBed.configureTestingModule({
      providers: [
        TicketStore,
        { provide: TicketApiService, useValue: apiMock }
      ]
    });

    store = TestBed.inject(TicketStore);
  });

  it('should initialize with empty tickets and default filter state', () => {
    expect(store.tickets()).toEqual([]);
    expect(store.filterState().category).toBe('ALL');
    expect(store.filterState().status).toBe('ALL');
    expect(store.filterState().priority).toBe('ALL');
    expect(store.isLoading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('should load tickets and reactively derive ticketCounts, priorityCounts and overdueTickets', async () => {
    await store.loadTickets();

    expect(store.tickets().length).toBe(2);
    expect(store.ticketCounts().total).toBe(2);
    expect(store.ticketCounts().open).toBe(1);
    expect(store.ticketCounts().resolved).toBe(1);
    expect(store.priorityCounts().critical).toBe(1);
    expect(store.priorityCounts().low).toBe(1);

    // TCK-1001 is overdue (due in past and Open)
    expect(store.overdueTickets().length).toBe(1);
    expect(store.overdueTickets()[0].id).toBe('TCK-1001');

    // TCK-1001 is Critical and Open, so highPriorityTickets contains it
    expect(store.highPriorityTickets().length).toBe(1);
  });

  it('should filter tickets reactively using setFilter without mutating original tickets', async () => {
    await store.loadTickets();

    store.setFilter({ query: 'timeout' });
    expect(store.filteredTickets().length).toBe(1);
    expect(store.filteredTickets()[0].id).toBe('TCK-1001');

    store.setFilter({ query: '', category: 'Bug Report' });
    expect(store.filteredTickets().length).toBe(1);
    expect(store.filteredTickets()[0].id).toBe('TCK-1002');

    store.resetFilter();
    expect(store.filteredTickets().length).toBe(2);
  });

  it('should update ticket status immutably and immediately reflect across state', async () => {
    await store.loadTickets();

    const success = await store.updateStatus('TCK-1001', 'In Progress');
    expect(success).toBe(true);

    const updated = store.tickets().find(t => t.id === 'TCK-1001');
    expect(updated?.status).toBe('In Progress');
    expect(store.ticketCounts().inProgress).toBe(1);
    expect(store.ticketCounts().open).toBe(0);
  });

  it('should delete a ticket immutably from store state', async () => {
    await store.loadTickets();
    expect(store.tickets().length).toBe(2);

    const success = await store.deleteTicket('TCK-1002');
    expect(success).toBe(true);
    expect(store.tickets().length).toBe(1);
    expect(store.tickets().find(t => t.id === 'TCK-1002')).toBeUndefined();
  });
});
