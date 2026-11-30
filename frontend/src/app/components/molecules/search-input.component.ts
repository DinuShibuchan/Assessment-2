import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="search-wrap">
      <span class="search-icon">🔍</span>
      <input
        type="text"
        [value]="value()"
        [placeholder]="placeholder()"
        (input)="onInput($event)"
        class="search-input"
      />
      @if (value()) {
        <button type="button" class="clear-btn" (click)="clear()" aria-label="Clear search">✕</button>
      }
    </div>
  `,
  styles: [`
    .search-wrap {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
    }
    .search-icon {
      position: absolute;
      left: 0.75rem;
      font-size: 0.875rem;
      pointer-events: none;
      opacity: 0.6;
    }
    .search-input {
      width: 100%;
      padding: 0.5rem 2rem 0.5rem 2.25rem;
      background-color: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      color: var(--text-main);
      font-size: 0.875rem;
      outline: none;
      transition: border-color 0.15s ease;
    }
    .search-input:focus {
      border-color: var(--border-focus);
      background-color: var(--bg-card-hover);
    }
    .clear-btn {
      position: absolute;
      right: 0.5rem;
      background: none;
      border: none;
      color: var(--text-dim);
      cursor: pointer;
      font-size: 0.75rem;
      padding: 0.25rem;
      border-radius: 50%;
    }
    .clear-btn:hover {
      color: var(--text-main);
    }
  `]
})
export class SearchInputComponent {
  value = input<string>('');
  placeholder = input<string>('Search tickets by title or ID...');
  searchChanged = output<string>();

  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.searchChanged.emit(val);
  }

  clear(): void {
    this.searchChanged.emit('');
  }
}
