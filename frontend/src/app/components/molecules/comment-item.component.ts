import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AvatarComponent } from '../atoms/avatar.component.js';
import { TicketComment } from '../../models/ticket.model.js';

@Component({
  selector: 'app-comment-item',
  standalone: true,
  imports: [CommonModule, DatePipe, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="comment-item">
      <app-avatar [src]="comment().author?.avatar" [name]="comment().author?.name || 'Support Agent'" size="md" />
      <div class="comment-body-wrap">
        <div class="comment-header">
          <span class="comment-author">{{ comment().author?.name || 'Support Agent' }}</span>
          <span class="comment-time">{{ comment().createdAt | date:'MMM d, y, h:mm a' }}</span>
        </div>
        <div class="comment-content">
          {{ comment().content }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .comment-item {
      display: flex;
      gap: 0.875rem;
      padding: 1rem;
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      transition: border-color 0.15s ease;
    }
    .comment-item:hover {
      border-color: rgba(255, 255, 255, 0.12);
    }
    .comment-body-wrap {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .comment-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .comment-author {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .comment-time {
      font-size: 0.75rem;
      color: var(--text-dim);
    }
    .comment-content {
      font-size: 0.875rem;
      color: var(--text-muted);
      line-height: 1.5;
      white-space: pre-wrap;
    }
  `]
})
export class CommentItemComponent {
  comment = input.required<TicketComment>();
}
