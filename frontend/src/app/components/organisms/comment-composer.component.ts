import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../atoms/button.component.js';
import { User } from '../../models/ticket.model.js';

@Component({
  selector: 'app-comment-composer',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="composer-container">
      <div class="composer-header">
        <span class="composer-title">Post Internal Comment</span>
        <div class="author-select-wrap">
          <label for="comment-author" class="author-label">Posting as:</label>
          <select id="comment-author" [(ngModel)]="selectedAuthorId" class="author-select">
            @for (u of users(); track u.id) {
              <option [value]="u.id">{{ u.name }} ({{ u.role }})</option>
            }
          </select>
        </div>
      </div>

      <div class="textarea-wrap">
        <textarea
          [(ngModel)]="content"
          placeholder="Type an update, diagnostic note, or customer response..."
          rows="3"
          class="composer-textarea"
        ></textarea>
      </div>

      <div class="composer-footer">
        <span class="char-count">{{ content().length }} characters</span>
        <app-button
          variant="primary"
          size="sm"
          [disabled]="!content().trim() || submitting()"
          [loading]="submitting()"
          (clicked)="submit()"
        >
          Post Comment
        </app-button>
      </div>
    </div>
  `,
  styles: [`
    .composer-container {
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.125rem;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .composer-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .composer-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .author-select-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .author-label {
      font-size: 0.75rem;
      color: var(--text-dim);
    }
    .author-select {
      background-color: var(--bg-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      color: var(--text-main);
      font-size: 0.75rem;
      padding: 0.25rem 0.5rem;
      outline: none;
    }

    .composer-textarea {
      width: 100%;
      background-color: var(--bg-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      color: var(--text-main);
      font-size: 0.875rem;
      padding: 0.75rem;
      resize: vertical;
      outline: none;
      transition: border-color 0.15s ease;
    }
    .composer-textarea:focus {
      border-color: var(--border-focus);
    }

    .composer-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .char-count {
      font-size: 0.75rem;
      color: var(--text-dim);
    }
  `]
})
export class CommentComposerComponent {
  users = input<User[]>([]);
  submitting = input<boolean>(false);
  commentSubmitted = output<{ content: string; authorId: string }>();

  selectedAuthorId = signal<string>('usr_1');
  content = signal<string>('');

  submit(): void {
    if (!this.content().trim()) {
      return;
    }
    this.commentSubmitted.emit({
      content: this.content().trim(),
      authorId: this.selectedAuthorId()
    });
    this.content.set('');
  }
}
