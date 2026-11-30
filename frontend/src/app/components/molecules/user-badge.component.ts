import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarComponent } from '../atoms/avatar.component.js';
import { User } from '../../models/ticket.model.js';

@Component({
  selector: 'app-user-badge',
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (user()) {
      <div class="user-badge">
        <app-avatar [src]="user()?.avatar" [name]="user()!.name" size="sm" />
        <div class="user-info">
          <span class="user-name">{{ user()!.name }}</span>
          @if (showRole() && user()?.role) {
            <span class="user-role">{{ user()!.role }}</span>
          }
        </div>
      </div>
    } @else {
      <div class="user-badge unassigned">
        <span class="unassigned-dot"></span>
        <span class="unassigned-text">Unassigned</span>
      </div>
    }
  `,
  styles: [`
    .user-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }
    .user-info {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }
    .user-name {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-main);
    }
    .user-role {
      font-size: 0.6875rem;
      color: var(--text-dim);
    }
    .unassigned {
      color: var(--text-dim);
      font-size: 0.8125rem;
    }
    .unassigned-dot {
      width: 0.5rem;
      height: 0.5rem;
      border-radius: 50%;
      background-color: var(--text-dim);
      opacity: 0.6;
    }
  `]
})
export class UserBadgeComponent {
  user = input<User | null | undefined>(null);
  showRole = input<boolean>(false);
}
