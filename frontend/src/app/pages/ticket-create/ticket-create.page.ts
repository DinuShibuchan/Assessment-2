import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TicketStore } from '../../store/ticket.store.js';
import { TicketFormComponent, TicketFormData } from '../../components/organisms/ticket-form.component.js';

@Component({
  selector: 'app-ticket-create-page',
  standalone: true,
  imports: [CommonModule, TicketFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-wrap">
      <app-ticket-form
        mode="create"
        [users]="store.users()"
        [submitting]="submitting()"
        (formSubmitted)="onFormSubmit($event)"
        (cancelled)="onCancel()"
      />
    </div>
  `,
  styles: [`
    .page-wrap {
      padding: 1rem 0;
    }
  `]
})
export class TicketCreatePageComponent implements OnInit {
  store = inject(TicketStore);
  private router = inject(Router);

  submitting = signal<boolean>(false);

  ngOnInit(): void {
    if (this.store.users().length === 0) {
      this.store.loadUsers();
    }
  }

  async onFormSubmit(data: TicketFormData): Promise<void> {
    this.submitting.set(true);
    const created = await this.store.createTicket({
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: data.status,
      assignedUserId: data.assignedUserId,
      dueDate: data.dueDate
    });
    this.submitting.set(false);

    if (created) {
      this.router.navigate(['/tickets', created.id]);
    } else {
      this.router.navigate(['/tickets']);
    }
  }

  onCancel(): void {
    this.router.navigate(['/tickets']);
  }
}
