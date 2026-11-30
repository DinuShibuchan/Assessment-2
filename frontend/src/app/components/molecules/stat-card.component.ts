import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'stat-card border-' + accent()">
      <div class="stat-content">
        <span class="stat-title">{{ title() }}</span>
        <div class="stat-value-row">
          <span class="stat-value">{{ value() }}</span>
          @if (trend()) {
            <span class="stat-trend">{{ trend() }}</span>
          }
        </div>
        @if (subtitle()) {
          <span class="stat-subtitle">{{ subtitle() }}</span>
        }
      </div>
      @if (icon()) {
        <div class="stat-icon-wrap" [class]="'icon-' + accent()">
          <span class="stat-icon-char">{{ icon() }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
      position: relative;
      overflow: hidden;
    }
    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
      border-color: rgba(255, 255, 255, 0.15);
    }

    .border-primary { border-left: 4px solid var(--primary); }
    .border-warning { border-left: 4px solid var(--warning); }
    .border-danger { border-left: 4px solid var(--danger); }
    .border-success { border-left: 4px solid var(--success); }
    .border-purple { border-left: 4px solid var(--accent-purple); }

    .stat-content {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .stat-title {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .stat-value-row {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
    }
    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-main);
      line-height: 1.1;
    }
    .stat-trend {
      font-size: 0.75rem;
      color: var(--success);
      font-weight: 600;
    }
    .stat-subtitle {
      font-size: 0.75rem;
      color: var(--text-dim);
    }

    .stat-icon-wrap {
      width: 2.75rem;
      height: 2.75rem;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      flex-shrink: 0;
    }
    .icon-primary { background: rgba(56, 189, 248, 0.12); color: var(--primary); }
    .icon-warning { background: rgba(251, 191, 36, 0.12); color: var(--warning); }
    .icon-danger { background: rgba(248, 113, 113, 0.12); color: var(--danger); }
    .icon-success { background: rgba(52, 211, 153, 0.12); color: var(--success); }
    .icon-purple { background: rgba(192, 132, 252, 0.12); color: var(--accent-purple); }
  `]
})
export class StatCardComponent {
  title = input.required<string>();
  value = input.required<number | string>();
  subtitle = input<string>('');
  trend = input<string>('');
  icon = input<string>('');
  accent = input<'primary' | 'warning' | 'danger' | 'success' | 'purple'>('primary');
}
