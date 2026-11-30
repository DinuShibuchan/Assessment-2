export type TicketCategory =
  | 'Technical Issue'
  | 'Bug Report'
  | 'Feature Request'
  | 'Account Issue'
  | 'General Support';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  authorId: string;
  author?: User;
  content: string;
  createdAt: string;
}

export interface ActivityTimelineEvent {
  id: string;
  ticketId: string;
  type: 'CREATED' | 'UPDATED' | 'STATUS_CHANGED' | 'ASSIGNMENT_CHANGED' | 'COMMENT_ADDED';
  details: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedUserId?: string | null;
  assignedUser?: User | null;
  createdAt: string;
  updatedAt: string;
  dueDate: string;
  comments?: TicketComment[];
  timeline?: ActivityTimelineEvent[];
}

export interface TicketFilterState {
  query: string;
  category: string;
  status: string;
  priority: string;
  assignedTo: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface DashboardSummary {
  total: number;
  statusCounts: {
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
  };
  priorityCounts: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  highPriorityTickets: {
    id: string;
    title: string;
    priority: TicketPriority;
    status: TicketStatus;
    due_date: string;
    assigned_to?: string;
  }[];
  overdueTickets: {
    id: string;
    title: string;
    priority: TicketPriority;
    status: TicketStatus;
    due_date: string;
    assigned_to?: string;
  }[];
  recentTickets: {
    id: string;
    title: string;
    category: TicketCategory;
    priority: TicketPriority;
    status: TicketStatus;
    created_at: string;
    updated_at: string;
    assigned_to?: string;
  }[];
  monthlySummary: {
    month: string;
    resolved: number;
    opened: number;
  }[];
}
