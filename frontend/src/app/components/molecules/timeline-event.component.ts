import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivityTimelineEvent } from '../../models/ticket.model.js';

@Component({
  selector: 'app-timeline-event',
  standalone: true,
  imports: [CommonModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="timeline-row">
      <div class="timeline-node" [class]="'node-' + event().type.toLowerCase()">
        <span class="node-icon">{{ eventIcon() }}</span>
      </div>
      <div class="timeline-content">
        <span class="timeline-desc">{{ event().details }}</span>
        <span class="timeline-time">{{ event().createdAt | date:'MMM d, y, h:mm a' }}</span>
      </div>
    </div>
  `,
  styles: [`
    .timeline-row {
      display: flex;
      gap: 0.875rem;
      position: relative;
      padding-bottom: 1.25rem;
    }
    .timeline-row:not(:last-child)::after {
      content: '';
      position: absolute;
      left: 0.875rem;
      top: 1.75rem;
      bottom: 0;
      width: 2px;
      background-color: var(--border-subtle);
    }
    .timeline-node {
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      flex-shrink: 0;
      z-index: 1;
      border: 2px solid var(--bg-primary);
    }
    .node-created { background: rgba(56, 189, 248, 0.2); color: var(--primary); }
    .node-status_changed { background: rgba(168, 85, 247, 0.2); color: var(--accent-purple); }
    .node-assignment_changed { background: rgba(251, 191, 36, 0.2); color: var(--warning); }
    .node-comment_added { background: rgba(52, 211, 153, 0.2); color: var(--success); }
    .node-updated { background: rgba(148, 163, 184, 0.2); color: var(--text-muted); }

    .timeline-content {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }
    .timeline-desc {
      font-size: 0.8125rem;
      color: var(--text-main);
      line-height: 1.35;
    }
    .timeline-time {
      font-size: 0.6875rem;
      color: var(--text-dim);
    }
  `]
})
export class TimelineEventComponent {
  event = input.required<ActivityTimelineEvent>();

  eventIcon = computed(() => {
    switch (this.event().type) {
      case 'CREATED': return '✨';
      case 'STATUS_CHANGED': return '🔄';
      case 'ASSIGNMENT_CHANGED': return '👤';
      case 'COMMENT_ADDED': return '💬';
      case 'UPDATED': return '📝';
      default: return '📌';
    }
  });
}
