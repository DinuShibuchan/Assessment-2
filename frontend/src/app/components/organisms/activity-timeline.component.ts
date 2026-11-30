import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineEventComponent } from '../molecules/timeline-event.component.js';
import { ActivityTimelineEvent } from '../../models/ticket.model.js';

@Component({
  selector: 'app-activity-timeline',
  standalone: true,
  imports: [CommonModule, TimelineEventComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="timeline-container">
      <h3 class="timeline-title">Activity Timeline & Audit Log</h3>
      @if (events() && events()!.length > 0) {
        <div class="timeline-list">
          @for (event of events(); track event.id) {
            <app-timeline-event [event]="event" />
          }
        </div>
      } @else {
        <div class="timeline-empty">
          <span class="empty-txt">No recorded activity history.</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .timeline-container {
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.25rem;
    }
    .timeline-title {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-main);
      margin-bottom: 1.25rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .timeline-list {
      display: flex;
      flex-direction: column;
    }
    .timeline-empty {
      padding: 1rem 0;
      color: var(--text-dim);
      font-size: 0.8125rem;
      text-align: center;
    }
  `]
})
export class ActivityTimelineComponent {
  events = input<ActivityTimelineEvent[] | undefined>([]);
}
