import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../atoms/button.component.js';

@Component({
  selector: 'app-ai-suggestion-chip',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ai-chip">
      <span class="ai-sparkle">✨</span>
      <div class="ai-chip-text">
        <span class="ai-label">{{ label() }}:</span>
        <strong class="ai-value">{{ value() }}</strong>
      </div>
      @if (actionable()) {
        <app-button variant="ai" size="sm" (clicked)="applied.emit(value())">
          Apply
        </app-button>
      }
    </div>
  `,
  styles: [`
    .ai-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      padding: 0.35rem 0.65rem;
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.12) 0%, rgba(59, 130, 246, 0.12) 100%);
      border: 1px solid rgba(168, 85, 247, 0.3);
      border-radius: var(--radius-sm);
    }
    .ai-sparkle {
      font-size: 0.875rem;
    }
    .ai-chip-text {
      display: inline-flex;
      gap: 0.35rem;
      font-size: 0.8125rem;
    }
    .ai-label {
      color: var(--text-muted);
    }
    .ai-value {
      color: #c084fc;
      font-weight: 600;
    }
  `]
})
export class AiSuggestionChipComponent {
  label = input.required<string>();
  value = input.required<string>();
  actionable = input<boolean>(true);
  applied = output<string>();
}
