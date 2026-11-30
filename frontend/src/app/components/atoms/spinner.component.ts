import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'spinner spinner-' + size()" [attr.aria-label]="label()" role="status"></div>
  `,
  styles: [`
    .spinner {
      display: inline-block;
      border: 2px solid rgba(255, 255, 255, 0.2);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    .spinner-sm { width: 1rem; height: 1rem; border-width: 2px; }
    .spinner-md { width: 1.75rem; height: 1.75rem; border-width: 3px; }
    .spinner-lg { width: 2.75rem; height: 2.75rem; border-width: 4px; }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class SpinnerComponent {
  size = input<'sm' | 'md' | 'lg'>('md');
  label = input<string>('Loading...');
}
