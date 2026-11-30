import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'avatar avatar-' + size()" [title]="name()">
      @if (src()) {
        <img [src]="src()" [alt]="name()" class="avatar-img" (error)="onImageError()" />
      } @else {
        <span class="avatar-initials">{{ initials() }}</span>
      }
    </div>
  `,
  styles: [`
    .avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      color: #ffffff;
      font-weight: 600;
      overflow: hidden;
      flex-shrink: 0;
      border: 2px solid var(--border-subtle);
    }
    .avatar-sm { width: 1.75rem; height: 1.75rem; font-size: 0.6875rem; }
    .avatar-md { width: 2.25rem; height: 2.25rem; font-size: 0.8125rem; }
    .avatar-lg { width: 3rem; height: 3rem; font-size: 1.125rem; }

    .avatar-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .avatar-initials {
      text-transform: uppercase;
    }
  `]
})
export class AvatarComponent {
  src = input<string | null | undefined>(null);
  name = input<string>('User');
  size = input<'sm' | 'md' | 'lg'>('md');

  initials = computed(() => {
    const parts = this.name().trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return (this.name().substring(0, 2) || 'U').toUpperCase();
  });

  onImageError(): void {
    // Falls back to initials automatically
  }
}
