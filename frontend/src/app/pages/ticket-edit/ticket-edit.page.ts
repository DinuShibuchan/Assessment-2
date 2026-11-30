import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TicketStore } from '../../store/ticket.store.js';
import { TicketFormComponent, TicketFormData } from '../../components/organisms/ticket-form.component.js';
import { SpinnerComponent } from '../../components/atoms/spinner.component.js';

@Component({
  selector: 'app-ticket-edit-page',
  standalone: true,
  imports: [CommonModule, TicketFormComponent, SpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-wrap">
      @if (store.isLoading() && !store.selectedTicket()) {
        <div class="loading-wrap">
          <app-spinner size="lg" label="Loading ticket..." />
          <p>Preparing ticket for editing...</p>
        </div>
      } @else if (store.selectedTicket(); as ticket) {
        <app-ticket-form
          mode="edit"
          [initialTicket]="ticket"
          [users]="store.users()"
          [submitting]="submitting()"
          (formSubmitted)="onFormSubmit($event, ticket.id)"
          (cancelled)="onCancel(ticket.id)"
        />
      }
    </div>
  `,
  styles: [`
    .page-wrap {
      padding: 1rem 0;
    }
    .loading-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 4rem 1rem;
      color: var(--text-dim);
    }
  `]
})
export class TicketEditPageComponent implements OnInit {
  store = inject(TicketStore);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  submitting = signal<boolean>(false);

  ngOnInit(): void {
    if (this.store.users().length === 0) {
      this.store.loadUsers();
    }
    const ticketId = this.route.snapshot.paramMap.get('id');
    if (ticketId) {
      this.store.loadTicketById(ticketId);
    }
  }

  async onFormSubmit(data: TicketFormData, ticketId: string): Promise<void> {
    this.submitting.set(true);
    const success = await this.store.updateTicket(ticketId, {
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: data.status,
      assignedUserId: data.assignedUserId,
      dueDate: data.dueDate
    });
    this.submitting.set(false);

    if (success) {
      this.router.navigate(['/tickets', ticketId]);
    }
  }

  onCancel(ticketId: string): void {
    this.router.navigate(['/tickets', ticketId]);
  }
}
