import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TicketStore } from '../../store/ticket.store.js';
import { BadgeComponent } from '../../components/atoms/badge.component.js';
import { ButtonComponent } from '../../components/atoms/button.component.js';
import { SpinnerComponent } from '../../components/atoms/spinner.component.js';
import { CommentItemComponent } from '../../components/molecules/comment-item.component.js';
import { CommentComposerComponent } from '../../components/organisms/comment-composer.component.js';
import { ActivityTimelineComponent } from '../../components/organisms/activity-timeline.component.js';
import { AiAssistantPanelComponent } from '../../components/organisms/ai-assistant-panel.component.js';
import { AiService } from '../../services/ai.service.js';
import { Ticket } from '../../models/ticket.model.js';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-ticket-detail-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    DatePipe,
    BadgeComponent,
    ButtonComponent,
    SpinnerComponent,
    CommentItemComponent,
    CommentComposerComponent,
    ActivityTimelineComponent,
    AiAssistantPanelComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ticket-detail-page">
      <!-- Loading State -->
      @if (store.isLoading() && !store.selectedTicket()) {
        <div class="detail-loading">
          <app-spinner size="lg" label="Loading ticket details..." />
          <p>Retrieving ticket metadata, conversation, and audit timeline...</p>
        </div>
      }

      @if (store.selectedTicket(); as ticket) {
        <!-- Page Header -->
        <div class="detail-header">
          <div class="header-left">
            <div class="header-breadcrumbs">
              <a routerLink="/tickets" class="back-link">← Back to Ticket List</a>
              <span class="sep">/</span>
              <span class="ticket-code">{{ ticket.id }}</span>
            </div>
            <h1 class="ticket-heading">{{ ticket.title }}</h1>
            <div class="header-meta-pills">
              <span class="cat-pill">{{ ticket.category }}</span>
              <app-badge [variant]="ticket.priority">{{ ticket.priority }} Priority</app-badge>
              <app-badge [variant]="ticket.status">{{ ticket.status }}</app-badge>
              <span class="created-info">Created {{ ticket.createdAt | date:'MMM d, y, h:mm a' }}</span>
            </div>
          </div>

          <div class="header-actions">
            <a [routerLink]="['/tickets', ticket.id, 'edit']">
              <app-button variant="secondary" size="md">✏️ Edit Details</app-button>
            </a>
          </div>
        </div>

        <!-- 2-Column Responsive Layout -->
        <div class="detail-columns">
          <!-- Left Main Column: Description & Conversation -->
          <div class="left-main">
            <!-- Issue Description Card -->
            <div class="detail-card">
              <h2 class="card-title">Issue Description</h2>
              <div class="description-body">
                {{ ticket.description }}
              </div>
            </div>

            <!-- Conversation & Comments Section -->
            <div class="detail-card">
              <div class="card-header-row">
                <h2 class="card-title">Conversation & Support History</h2>
                <span class="comment-count-badge">{{ ticket.comments?.length || 0 }} Notes</span>
              </div>

              <div class="comments-list">
                @for (c of ticket.comments; track c.id) {
                  <app-comment-item [comment]="c" />
                } @empty {
                  <div class="empty-comments">
                    <span>💬 No comments yet. Post the first update below.</span>
                  </div>
                }
              </div>

              <!-- Comment Composer Organism -->
              <div class="composer-divider"></div>
              <app-comment-composer
                [users]="store.users()"
                [submitting]="isPostingComment()"
                (commentSubmitted)="onCommentSubmit($event)"
              />
            </div>
          </div>

          <!-- Right Sidebar Column: Workflow Controls, AI Copilot & Timeline -->
          <div class="right-sidebar">
            <!-- Quick Workflow Actions Card -->
            <div class="detail-card">
              <h3 class="card-title">Workflow Actions</h3>
              
              <!-- Quick Status Selector -->
              <div class="workflow-control-group">
                <label for="detail-status" class="ctrl-label">Ticket Status</label>
                <select
                  id="detail-status"
                  [value]="ticket.status"
                  (change)="onStatusChange($event)"
                  class="ctrl-select"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <!-- Quick Assignee Selector -->
              <div class="workflow-control-group">
                <label for="detail-assignee" class="ctrl-label">Assignee</label>
                <select
                  id="detail-assignee"
                  [value]="ticket.assignedUserId || ''"
                  (change)="onAssigneeChange($event)"
                  class="ctrl-select"
                >
                  <option value="">Unassigned</option>
                  @for (u of store.users(); track u.id) {
                    <option [value]="u.id">{{ u.name }} ({{ u.role }})</option>
                  }
                </select>
              </div>

              <!-- Target Due Date -->
              <div class="workflow-control-group">
                <span class="ctrl-label">Target SLA Due Date</span>
                <span class="due-val" [class.is-past]="isPastDue(ticket.dueDate)">
                  {{ ticket.dueDate | date:'mediumDate' }}
                  @if (isPastDue(ticket.dueDate)) {
                    <span class="overdue-pill">Overdue</span>
                  }
                </span>
              </div>
            </div>

            <!-- AI Copilot Assistant Organism -->
            <app-ai-assistant-panel
              [loading]="isAiAnalyzing()"
              [error]="aiError()"
              [summary]="aiSummary()"
              [diagnosticSteps]="aiDiagnosticSteps()"
              [resLoading]="isGeneratingResolution()"
              [resolutionBrief]="aiResolutionBrief()"
              [kbSnippet]="aiKbSnippet()"
              (analyzeIssue)="runAiAnalysis(ticket)"
              (generateResolution)="runResolutionSummary(ticket)"
            />

            <!-- Activity Timeline Audit Log Organism -->
            <app-activity-timeline [events]="ticket.timeline" />
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .ticket-detail-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .detail-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 4rem 1rem;
      color: var(--text-dim);
    }

    .detail-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1.5rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
    }
    .header-left {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .header-breadcrumbs {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8125rem;
    }
    .back-link {
      color: var(--primary);
    }
    .back-link:hover {
      text-decoration: underline;
    }
    .sep {
      color: var(--text-dim);
    }
    .ticket-code {
      font-family: monospace;
      color: var(--text-dim);
      font-weight: 600;
    }
    .ticket-heading {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-main);
      line-height: 1.3;
    }
    .header-meta-pills {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .cat-pill {
      font-size: 0.75rem;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-subtle);
      padding: 0.2rem 0.5rem;
      border-radius: var(--radius-sm);
      color: var(--text-muted);
    }
    .created-info {
      font-size: 0.75rem;
      color: var(--text-dim);
    }

    .detail-columns {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1.5rem;
    }
    @media (max-width: 960px) {
      .detail-columns {
        grid-template-columns: 1fr;
      }
    }

    .left-main {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .right-sidebar {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .detail-card {
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .card-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-main);
    }
    .card-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .comment-count-badge {
      font-size: 0.75rem;
      color: var(--text-dim);
      background: rgba(255, 255, 255, 0.04);
      padding: 0.2rem 0.5rem;
      border-radius: 9999px;
    }

    .description-body {
      font-size: 0.9375rem;
      color: var(--text-muted);
      line-height: 1.6;
      white-space: pre-wrap;
      background: rgba(0, 0, 0, 0.2);
      padding: 1rem;
      border-radius: var(--radius-sm);
      border-left: 3px solid var(--primary);
    }

    .comments-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .empty-comments {
      padding: 1.5rem;
      text-align: center;
      color: var(--text-dim);
      font-size: 0.875rem;
    }
    .composer-divider {
      height: 1px;
      background: var(--border-subtle);
      margin: 0.5rem 0;
    }

    .workflow-control-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .ctrl-label {
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .ctrl-select {
      width: 100%;
      background-color: var(--bg-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      color: var(--text-main);
      padding: 0.5rem;
      font-size: 0.8125rem;
      outline: none;
    }
    .ctrl-select:focus {
      border-color: var(--border-focus);
    }
    .due-val {
      font-size: 0.875rem;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .due-val.is-past {
      color: var(--danger);
      font-weight: 600;
    }
    .overdue-pill {
      font-size: 0.6875rem;
      background: rgba(248, 113, 113, 0.15);
      color: var(--danger);
      padding: 0.1rem 0.35rem;
      border-radius: 4px;
      text-transform: uppercase;
    }
  `]
})
export class TicketDetailPageComponent implements OnInit {
  store = inject(TicketStore);
  private route = inject(ActivatedRoute);
  private aiService = inject(AiService);

  isPostingComment = signal<boolean>(false);

  // AI Copilot State
  isAiAnalyzing = signal<boolean>(false);
  aiError = signal<string | null>(null);
  aiSummary = signal<string | undefined>('');
  aiDiagnosticSteps = signal<string[] | undefined>([]);
  isGeneratingResolution = signal<boolean>(false);
  aiResolutionBrief = signal<string | undefined>('');
  aiKbSnippet = signal<string | undefined>('');

  ngOnInit(): void {
    if (this.store.users().length === 0) {
      this.store.loadUsers();
    }
    const ticketId = this.route.snapshot.paramMap.get('id');
    if (ticketId) {
      this.store.loadTicketById(ticketId);
    }
  }

  isPastDue(dueDate: string): boolean {
    return new Date(dueDate).getTime() < Date.now();
  }

  async onStatusChange(e: Event): Promise<void> {
    const status = (e.target as HTMLSelectElement).value;
    const ticket = this.store.selectedTicket();
    if (ticket) {
      await this.store.updateStatus(ticket.id, status);
    }
  }

  async onAssigneeChange(e: Event): Promise<void> {
    const val = (e.target as HTMLSelectElement).value;
    const assignedUserId = val ? val : null;
    const ticket = this.store.selectedTicket();
    if (ticket) {
      await this.store.updateAssignment(ticket.id, assignedUserId);
    }
  }

  async onCommentSubmit(payload: { content: string; authorId: string }): Promise<void> {
    const ticket = this.store.selectedTicket();
    if (!ticket) return;

    this.isPostingComment.set(true);
    await this.store.addComment(ticket.id, payload.content, payload.authorId);
    this.isPostingComment.set(false);
  }

  async runAiAnalysis(ticket: Ticket): Promise<void> {
    this.isAiAnalyzing.set(true);
    this.aiError.set(null);
    try {
      const res = await firstValueFrom(
        this.aiService.summarizeAndDiagnose({
          title: ticket.title,
          description: ticket.description,
          category: ticket.category,
          priority: ticket.priority
        })
      );
      if (res.success && res.data) {
        this.aiSummary.set(res.data.executiveSummary);
        this.aiDiagnosticSteps.set(res.data.diagnosticSteps);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI diagnostic analysis failed';
      this.aiError.set(msg);
    } finally {
      this.isAiAnalyzing.set(false);
    }
  }

  async runResolutionSummary(ticket: Ticket): Promise<void> {
    this.isGeneratingResolution.set(true);
    try {
      const res = await firstValueFrom(
        this.aiService.generateResolutionSummary({
          ticketId: ticket.id,
          title: ticket.title,
          category: ticket.category,
          comments: ticket.comments || []
        })
      );
      if (res.success && res.data) {
        this.aiResolutionBrief.set(res.data.resolutionBrief);
        this.aiKbSnippet.set(res.data.kbSnippet);
      }
    } catch (err: unknown) {
      console.warn('Resolution summary failed:', err);
    } finally {
      this.isGeneratingResolution.set(false);
    }
  }
}
