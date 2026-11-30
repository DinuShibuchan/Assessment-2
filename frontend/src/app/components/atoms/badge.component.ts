import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="'badge badge-' + computedVariant()">
      <span class="badge-dot" aria-hidden="true"></span>
      <ng-content></ng-content>
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.2rem 0.55rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      border: 1px solid transparent;
      white-space: nowrap;
    }
    .badge-dot {
      width: 0.4rem;
      height: 0.4rem;
      border-radius: 50%;
      background-color: currentColor;
    }

    /* Priorities */
    .badge-critical {
      background-color: rgba(239, 68, 68, 0.15);
      color: #ef4444;
      border-color: rgba(239, 68, 68, 0.3);
    }
    .badge-high {
      background-color: rgba(249, 115, 22, 0.15);
      color: #f97316;
      border-color: rgba(249, 115, 22, 0.3);
    }
    .badge-medium {
      background-color: rgba(234, 179, 8, 0.15);
      color: #eab308;
      border-color: rgba(234, 179, 8, 0.3);
    }
    .badge-low {
      background-color: rgba(100, 116, 139, 0.2);
      color: #94a3b8;
      border-color: rgba(148, 163, 184, 0.3);
    }

    /* Statuses */
    .badge-open {
      background-color: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      border-color: rgba(56, 189, 248, 0.3);
    }
    .badge-in-progress {
      background-color: rgba(168, 85, 247, 0.15);
      color: #c084fc;
      border-color: rgba(168, 85, 247, 0.3);
    }
    .badge-resolved {
      background-color: rgba(34, 197, 94, 0.15);
      color: #22c55e;
      border-color: rgba(34, 197, 94, 0.3);
    }
    .badge-closed {
      background-color: rgba(71, 85, 105, 0.2);
      color: #64748b;
      border-color: rgba(71, 85, 105, 0.3);
    }

    /* Neutral */
    .badge-neutral {
      background-color: rgba(148, 163, 184, 0.12);
      color: #cbd5e1;
      border-color: rgba(148, 163, 184, 0.2);
    }
  `]
})
export class BadgeComponent {
  variant = input<string>('neutral');

  computedVariant = computed(() => {
    const raw = this.variant().toLowerCase().trim().replace(/\s+/g, '-');
    return raw;
  });
}
