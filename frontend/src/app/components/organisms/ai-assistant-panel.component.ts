import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../atoms/button.component.js';
import { SpinnerComponent } from '../atoms/spinner.component.js';

@Component({
  selector: 'app-ai-assistant-panel',
  standalone: true,
  imports: [CommonModule, ButtonComponent, SpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ai-panel">
      <div class="ai-header">
        <div class="ai-title-wrap">
          <span class="ai-badge-icon">⚡</span>
          <div>
            <h3 class="ai-title">AI Support Copilot</h3>
            <span class="ai-subtitle">Intelligent Diagnostic & Resolution Assistant</span>
          </div>
        </div>
        <app-button
          variant="ai"
          size="sm"
          [loading]="loading()"
          (clicked)="analyzeIssue.emit()"
        >
          {{ summary() ? 'Re-Analyze Issue' : 'Analyze & Diagnose' }}
        </app-button>
      </div>

      <!-- Loading State -->
      @if (loading()) {
        <div class="ai-loading">
          <app-spinner size="md" label="AI processing ticket context..." />
          <p class="ai-loading-text">Synthesizing telemetry context and diagnostic playbooks...</p>
        </div>
      }

      <!-- Error State -->
      @if (error()) {
        <div class="ai-error">
          <span class="error-icon">⚠️</span>
          <p class="error-text">{{ error() }}</p>
        </div>
      }

      <!-- AI Summary & Diagnostic Recommendations -->
      @if (summary() && !loading()) {
        <div class="ai-results">
          <div class="summary-section">
            <span class="section-badge">Executive Brief</span>
            <p class="summary-text">{{ summary() }}</p>
          </div>

          @if (diagnosticSteps() && diagnosticSteps()!.length > 0) {
            <div class="steps-section">
              <span class="section-badge">Recommended Diagnostic Playbook</span>
              <ol class="steps-list">
                @for (step of diagnosticSteps(); track step) {
                  <li class="step-item">
                    <span class="step-check">🔹</span>
                    <span class="step-desc">{{ step }}</span>
                  </li>
                }
              </ol>
            </div>
          }

          <!-- Resolution Summary Generator -->
          <div class="resolution-generator-box">
            <div class="res-box-header">
              <span class="res-box-title">Resolution Summary & Knowledge Base</span>
              <app-button
                variant="secondary"
                size="sm"
                [loading]="resLoading()"
                (clicked)="generateResolution.emit()"
              >
                Synthesize KB Snippet
              </app-button>
            </div>

            @if (resolutionBrief()) {
              <div class="res-output">
                <span class="res-label">Resolution Brief:</span>
                <p class="res-text">{{ resolutionBrief() }}</p>
                @if (kbSnippet()) {
                  <div class="kb-code-box">
                    <span class="kb-label">Knowledge Base Markdown:</span>
                    <pre class="kb-code"><code>{{ kbSnippet() }}</code></pre>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      } @else if (!loading() && !error()) {
        <div class="ai-idle">
          <p>Click <strong>Analyze & Diagnose</strong> to let AI inspect ticket symptoms and recommend immediate diagnostic steps.</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .ai-panel {
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%);
      border: 1px solid rgba(168, 85, 247, 0.3);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      position: relative;
      box-shadow: 0 4px 20px rgba(168, 85, 247, 0.1);
    }
    .ai-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
    }
    .ai-title-wrap {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .ai-badge-icon {
      font-size: 1.5rem;
    }
    .ai-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-main);
    }
    .ai-subtitle {
      font-size: 0.75rem;
      color: #c084fc;
    }

    .ai-loading {
      padding: 2rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }
    .ai-loading-text {
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .ai-error {
      margin-top: 1rem;
      padding: 0.75rem;
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: var(--radius-sm);
      color: var(--danger);
      font-size: 0.8125rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .ai-idle {
      padding: 1.5rem 0.5rem;
      text-align: center;
      color: var(--text-dim);
      font-size: 0.8125rem;
    }

    .ai-results {
      margin-top: 1rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .section-badge {
      display: inline-block;
      font-size: 0.6875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--primary);
      margin-bottom: 0.35rem;
    }
    .summary-text {
      font-size: 0.875rem;
      color: var(--text-main);
      line-height: 1.45;
      background: rgba(255, 255, 255, 0.03);
      padding: 0.75rem;
      border-radius: var(--radius-sm);
      border-left: 3px solid var(--primary);
    }

    .steps-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }
    .step-item {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
      font-size: 0.8125rem;
      color: var(--text-muted);
      line-height: 1.4;
      background: rgba(255, 255, 255, 0.02);
      padding: 0.5rem 0.75rem;
      border-radius: var(--radius-sm);
    }

    .resolution-generator-box {
      margin-top: 0.5rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--border-subtle);
    }
    .res-box-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 0.5rem;
    }
    .res-box-title {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .res-output {
      margin-top: 0.5rem;
      background: rgba(0, 0, 0, 0.2);
      padding: 0.75rem;
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .res-label {
      font-size: 0.6875rem;
      color: var(--text-dim);
      text-transform: uppercase;
      font-weight: 600;
    }
    .res-text {
      font-size: 0.8125rem;
      color: var(--text-main);
    }
    .kb-code-box {
      margin-top: 0.25rem;
    }
    .kb-label {
      font-size: 0.6875rem;
      color: #c084fc;
      font-weight: 600;
    }
    .kb-code {
      background: #090d16;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      padding: 0.6rem;
      font-size: 0.75rem;
      color: #cbd5e1;
      overflow-x: auto;
      white-space: pre-wrap;
      font-family: monospace;
      margin-top: 0.25rem;
    }
  `]
})
export class AiAssistantPanelComponent {
  loading = input<boolean>(false);
  error = input<string | null>(null);
  summary = input<string | undefined>('');
  diagnosticSteps = input<string[] | undefined>([]);
  resLoading = input<boolean>(false);
  resolutionBrief = input<string | undefined>('');
  kbSnippet = input<string | undefined>('');

  analyzeIssue = output<void>();
  generateResolution = output<void>();
}
