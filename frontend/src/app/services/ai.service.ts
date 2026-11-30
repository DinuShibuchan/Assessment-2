import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TicketCategory, TicketPriority } from '../models/ticket.model.js';

export interface AiTriageResponse {
  success: boolean;
  data: {
    category: TicketCategory;
    priority: TicketPriority;
    assignedUserId: string;
    confidence: number;
    reasoning: string;
    suggestedDueDateDays: number;
  };
}

export interface AiSummarizeResponse {
  success: boolean;
  data: {
    executiveSummary: string;
    diagnosticSteps: string[];
    generatedAt: string;
  };
}

export interface AiResolutionResponse {
  success: boolean;
  data: {
    ticketId: string;
    resolutionBrief: string;
    kbSnippet: string;
    generatedAt: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/api/ai';

  triageTicket(title: string, description: string): Observable<AiTriageResponse> {
    return this.http.post<AiTriageResponse>(`${this.baseUrl}/triage`, {
      title,
      description
    });
  }

  summarizeAndDiagnose(params: {
    title: string;
    description: string;
    category: string;
    priority: string;
  }): Observable<AiSummarizeResponse> {
    return this.http.post<AiSummarizeResponse>(`${this.baseUrl}/summarize-solution`, params);
  }

  generateResolutionSummary(params: {
    ticketId: string;
    title: string;
    category: string;
    comments?: { content: string }[];
  }): Observable<AiResolutionResponse> {
    return this.http.post<AiResolutionResponse>(`${this.baseUrl}/resolution-summary`, params);
  }
}
