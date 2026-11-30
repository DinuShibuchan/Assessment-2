import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from '../atoms/button.component.js';
import { AiSuggestionChipComponent } from '../molecules/ai-suggestion-chip.component.js';
import { Ticket, TicketCategory, TicketPriority, TicketStatus, User } from '../../models/ticket.model.js';
import { AiService } from '../../services/ai.service.js';

export interface TicketFormData {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assignedUserId: string | null;
  dueDate: string;
}

@Component({
  selector: 'app-ticket-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonComponent, AiSuggestionChipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="ticket-form">
      <div class="form-header-row">
        <h2 class="form-title">{{ mode() === 'create' ? 'Create New Support Ticket' : 'Edit Ticket #' + initialTicket()?.id }}</h2>
        
        <!-- AI Smart Triage Assistant Button -->
        <app-button
          type="button"
          variant="ai"
          size="sm"
          [loading]="isAiTriaging()"
          [disabled]="!form.get('title')?.value?.trim()"
          (clicked)="triggerAiTriage()"
        >
          ✨ AI Smart Triage
        </app-button>
      </div>

      <!-- AI Triage Suggestions Banner -->
      @if (aiSuggestions()) {
        <div class="ai-triage-card">
          <div class="ai-triage-header">
            <span class="ai-sparkle-icon">✨</span>
            <div class="ai-triage-info">
              <strong>AI Triage Insights:</strong>
              <p class="ai-reasoning">{{ aiSuggestions()?.reasoning }}</p>
            </div>
          </div>
          <div class="ai-chips-row">
            <app-ai-suggestion-chip
              label="Suggested Category"
              [value]="aiSuggestions()!.category"
              (applied)="applyCategory($event)"
            />
            <app-ai-suggestion-chip
              label="Recommended Priority"
              [value]="aiSuggestions()!.priority"
              (applied)="applyPriority($event)"
            />
            @if (getAssigneeName(aiSuggestions()!.assignedUserId)) {
              <app-ai-suggestion-chip
                label="Suggested Assignee"
                [value]="getAssigneeName(aiSuggestions()!.assignedUserId)!"
                (applied)="applyAssignee(aiSuggestions()!.assignedUserId)"
              />
            }
          </div>
        </div>
      }

      <!-- Title Input -->
      <div class="form-group">
        <label for="ticket-title" class="form-label">
          Ticket Title <span class="req">*</span>
        </label>
        <input
          id="ticket-title"
          type="text"
          formControlName="title"
          class="form-input"
          [class.has-error]="hasError('title')"
          placeholder="Concise summary of the problem or request..."
        />
        @if (hasError('title')) {
          <span class="error-msg">
            @if (form.get('title')?.hasError('required')) {
              Title is required.
            } @else if (form.get('title')?.hasError('minlength')) {
              Title must be at least 5 characters.
            }
          </span>
        }
      </div>

      <!-- Category & Priority Row -->
      <div class="form-row-2">
        <div class="form-group">
          <label for="ticket-category" class="form-label">
            Category <span class="req">*</span>
          </label>
          <select id="ticket-category" formControlName="category" class="form-select" [class.has-error]="hasError('category')">
            <option value="">Select a category</option>
            <option value="Technical Issue">Technical Issue</option>
            <option value="Bug Report">Bug Report</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Account Issue">Account Issue</option>
            <option value="General Support">General Support</option>
          </select>
          @if (hasError('category')) {
            <span class="error-msg">Please select an issue category.</span>
          }
        </div>

        <div class="form-group">
          <label for="ticket-priority" class="form-label">
            Priority <span class="req">*</span>
          </label>
          <select id="ticket-priority" formControlName="priority" class="form-select" [class.has-error]="hasError('priority')">
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
      </div>

      <!-- Status & Assignee Row -->
      <div class="form-row-2">
        <div class="form-group">
          <label for="ticket-status" class="form-label">Status</label>
          <select id="ticket-status" formControlName="status" class="form-select">
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div class="form-group">
          <label for="ticket-assignee" class="form-label">Assignee</label>
          <select id="ticket-assignee" formControlName="assignedUserId" class="form-select">
            <option [ngValue]="null">Unassigned</option>
            @for (u of users(); track u.id) {
              <option [value]="u.id">{{ u.name }} ({{ u.role }})</option>
            }
          </select>
        </div>
      </div>

      <!-- Due Date -->
      <div class="form-group">
        <label for="ticket-due-date" class="form-label">Due Date <span class="req">*</span></label>
        <input
          id="ticket-due-date"
          type="date"
          formControlName="dueDate"
          class="form-input date-input"
          [class.has-error]="hasError('dueDate')"
        />
        @if (hasError('dueDate')) {
          <span class="error-msg">A valid due date is required.</span>
        }
      </div>

      <!-- Description Textarea -->
      <div class="form-group">
        <label for="ticket-description" class="form-label">
          Detailed Description <span class="req">*</span>
        </label>
        <textarea
          id="ticket-description"
          rows="5"
          formControlName="description"
          class="form-textarea"
          [class.has-error]="hasError('description')"
          placeholder="Steps to reproduce, error codes, affected environment, or customer impact..."
        ></textarea>
        @if (hasError('description')) {
          <span class="error-msg">
            @if (form.get('description')?.hasError('required')) {
              Description cannot be empty.
            } @else if (form.get('description')?.hasError('minlength')) {
              Description must be at least 15 characters.
            }
          </span>
        }
      </div>

      <!-- Submit Actions -->
      <div class="form-actions">
        <app-button
          type="submit"
          variant="primary"
          size="md"
          [disabled]="form.invalid || submitting()"
          [loading]="submitting()"
        >
          {{ mode() === 'create' ? 'Create Ticket' : 'Save Changes' }}
        </app-button>
        <app-button
          type="button"
          variant="secondary"
          size="md"
          (clicked)="cancelled.emit()"
        >
          Cancel
        </app-button>
      </div>
    </form>
  `,
  styles: [`
    .ticket-form {
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      max-width: 800px;
      margin: 0 auto;
    }
    .form-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
    }
    .form-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .ai-triage-card {
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%);
      border: 1px solid rgba(168, 85, 247, 0.35);
      border-radius: var(--radius-sm);
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .ai-triage-header {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
    }
    .ai-sparkle-icon {
      font-size: 1.25rem;
    }
    .ai-triage-info strong {
      font-size: 0.875rem;
      color: #c084fc;
    }
    .ai-reasoning {
      font-size: 0.8125rem;
      color: var(--text-muted);
      margin-top: 0.15rem;
    }
    .ai-chips-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    @media (max-width: 600px) {
      .form-row-2 {
        grid-template-columns: 1fr;
      }
    }

    .form-label {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-muted);
    }
    .req {
      color: var(--danger);
    }

    .form-input, .form-select, .form-textarea {
      width: 100%;
      background-color: var(--bg-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      color: var(--text-main);
      padding: 0.55rem 0.75rem;
      font-size: 0.875rem;
      outline: none;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .form-input:focus, .form-select:focus, .form-textarea:focus {
      border-color: var(--border-focus);
      background-color: var(--bg-card-hover);
    }
    .form-input.has-error, .form-select.has-error, .form-textarea.has-error {
      border-color: var(--danger);
    }

    .error-msg {
      font-size: 0.75rem;
      color: var(--danger);
    }

    .form-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-top: 0.5rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--border-subtle);
    }
  `]
})
export class TicketFormComponent {
  private fb = inject(FormBuilder);
  private aiService = inject(AiService);

  mode = input<'create' | 'edit'>('create');
  initialTicket = input<Ticket | null>(null);
  users = input<User[]>([]);
  submitting = input<boolean>(false);

  formSubmitted = output<TicketFormData>();
  cancelled = output<void>();

  isAiTriaging = signal<boolean>(false);
  aiSuggestions = signal<{
    category: TicketCategory;
    priority: TicketPriority;
    assignedUserId: string;
    reasoning: string;
  } | null>(null);

  form: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', [Validators.required, Validators.minLength(15)]],
    category: ['Technical Issue', [Validators.required]],
    priority: ['Medium', [Validators.required]],
    status: ['Open', [Validators.required]],
    assignedUserId: [null],
    dueDate: [this.getDefaultDueDate(), [Validators.required]]
  });

  constructor() {
    effect(() => {
      const ticket = this.initialTicket();
      if (ticket) {
        const formattedDate = ticket.dueDate ? ticket.dueDate.substring(0, 10) : this.getDefaultDueDate();
        this.form.patchValue({
          title: ticket.title,
          description: ticket.description,
          category: ticket.category,
          priority: ticket.priority,
          status: ticket.status,
          assignedUserId: ticket.assignedUserId || null,
          dueDate: formattedDate
        });
      }
    });
  }

  hasError(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getDefaultDueDate(): string {
    const d = new Date(Date.now() + 5 * 86400000);
    return d.toISOString().substring(0, 10);
  }

  getAssigneeName(userId: string): string | null {
    const u = this.users().find((x) => x.id === userId);
    return u ? u.name : null;
  }

  triggerAiTriage(): void {
    const title = this.form.get('title')?.value || '';
    const description = this.form.get('description')?.value || '';

    this.isAiTriaging.set(true);
    this.aiService.triageTicket(title, description).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.aiSuggestions.set(res.data);
        }
        this.isAiTriaging.set(false);
      },
      error: () => {
        this.isAiTriaging.set(false);
      }
    });
  }

  applyCategory(cat: string): void {
    this.form.patchValue({ category: cat });
  }

  applyPriority(pri: string): void {
    this.form.patchValue({ priority: pri });
  }

  applyAssignee(userId: string): void {
    this.form.patchValue({ assignedUserId: userId });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const val = this.form.value;
    const formattedDueDate = new Date(val.dueDate).toISOString();

    this.formSubmitted.emit({
      ...val,
      dueDate: formattedDueDate
    });
  }
}
