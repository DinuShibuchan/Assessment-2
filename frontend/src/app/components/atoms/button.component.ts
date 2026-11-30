import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      [type]="type()"
      [disabled]="disabled() || loading()"
      [class]="'btn btn-' + variant() + ' btn-' + size()"
      (click)="clicked.emit($event)"
    >
      @if (loading()) {
        <span class="btn-spinner" aria-hidden="true"></span>
      }
      <ng-content></ng-content>
    </button>
  `,
  styles: [`
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      font-weight: 500;
      border-radius: var(--radius-sm);
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.15s ease-in-out;
      outline: none;
      white-space: nowrap;
    }
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .btn:focus-visible {
      box-shadow: 0 0 0 2px var(--border-focus);
    }
    .btn-sm { padding: 0.35rem 0.75rem; font-size: 0.8125rem; }
    .btn-md { padding: 0.5rem 1rem; font-size: 0.875rem; }
    .btn-lg { padding: 0.75rem 1.5rem; font-size: 1rem; }

    .btn-primary {
      background-color: var(--primary);
      color: #0f172a;
    }
    .btn-primary:hover:not(:disabled) {
      background-color: #0284c7;
      color: #ffffff;
    }

    .btn-secondary {
      background-color: var(--bg-card-elevated);
      color: var(--text-main);
      border-color: var(--border-subtle);
    }
    .btn-secondary:hover:not(:disabled) {
      background-color: #475569;
    }

    .btn-danger {
      background-color: rgba(248, 113, 113, 0.15);
      color: #f87171;
      border-color: rgba(248, 113, 113, 0.3);
    }
    .btn-danger:hover:not(:disabled) {
      background-color: #dc2626;
      color: #ffffff;
    }

    .btn-ghost {
      background-color: transparent;
      color: var(--text-muted);
    }
    .btn-ghost:hover:not(:disabled) {
      background-color: rgba(255, 255, 255, 0.05);
      color: var(--text-main);
    }

    .btn-ai {
      background: linear-gradient(135deg, #a855f7 0%, #3b82f6 100%);
      color: #ffffff;
      box-shadow: 0 0 15px rgba(168, 85, 247, 0.3);
    }
    .btn-ai:hover:not(:disabled) {
      opacity: 0.95;
      box-shadow: 0 0 20px rgba(168, 85, 247, 0.5);
    }

    .btn-spinner {
      width: 1rem;
      height: 1rem;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class ButtonComponent {
  variant = input<'primary' | 'secondary' | 'danger' | 'ghost' | 'ai'>('primary');
  size = input<'sm' | 'md' | 'lg'>('md');
  type = input<'button' | 'submit' | 'reset'>('button');
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  clicked = output<MouseEvent>();
}
