import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Ticket,
  TicketComment,
  TicketFilterState,
  DashboardSummary,
  User
} from '../models/ticket.model.js';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  message?: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TicketApiService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/api';

  getTickets(filter?: Partial<TicketFilterState>): Observable<ApiResponse<Ticket[]>> {
    let params = new HttpParams();
    if (filter) {
      if (filter.query) params = params.set('search', filter.query);
      if (filter.category) params = params.set('category', filter.category);
      if (filter.status) params = params.set('status', filter.status);
      if (filter.priority) params = params.set('priority', filter.priority);
      if (filter.assignedTo) params = params.set('assignedTo', filter.assignedTo);
      if (filter.sortBy) params = params.set('sortBy', filter.sortBy);
      if (filter.sortOrder) params = params.set('sortOrder', filter.sortOrder);
    }
    return this.http.get<ApiResponse<Ticket[]>>(`${this.baseUrl}/tickets`, { params });
  }

  getTicketById(id: string): Observable<ApiResponse<Ticket>> {
    return this.http.get<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${id}`);
  }

  createTicket(payload: {
    title: string;
    description: string;
    category: string;
    priority: string;
    status?: string;
    assignedUserId?: string | null;
    dueDate?: string;
  }): Observable<ApiResponse<Ticket>> {
    return this.http.post<ApiResponse<Ticket>>(`${this.baseUrl}/tickets`, payload);
  }

  updateTicket(id: string, payload: Partial<Ticket>): Observable<ApiResponse<Ticket>> {
    return this.http.put<ApiResponse<Ticket>>(`${this.baseUrl}/tickets/${id}`, payload);
  }

  deleteTicket(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/tickets/${id}`);
  }

  updateStatus(id: string, status: string): Observable<ApiResponse<{ status: string; updatedAt: string }>> {
    return this.http.patch<ApiResponse<{ status: string; updatedAt: string }>>(
      `${this.baseUrl}/tickets/${id}/status`,
      { status }
    );
  }

  updateAssignment(id: string, assignedUserId: string | null): Observable<ApiResponse<{ assignedUserId: string | null; updatedAt: string }>> {
    return this.http.patch<ApiResponse<{ assignedUserId: string | null; updatedAt: string }>>(
      `${this.baseUrl}/tickets/${id}/assignment`,
      { assignedUserId }
    );
  }

  addComment(id: string, payload: { content: string; authorId?: string }): Observable<ApiResponse<TicketComment>> {
    return this.http.post<ApiResponse<TicketComment>>(
      `${this.baseUrl}/tickets/${id}/comments`,
      payload
    );
  }

  getDashboardSummary(): Observable<ApiResponse<DashboardSummary>> {
    return this.http.get<ApiResponse<DashboardSummary>>(`${this.baseUrl}/dashboard/summary`);
  }

  getUsers(): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(`${this.baseUrl}/users`);
  }
}
