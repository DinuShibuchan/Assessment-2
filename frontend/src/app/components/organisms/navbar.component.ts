import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="app-header">
      <div class="header-container">
        <div class="brand-row">
          <a routerLink="/" class="brand-link">
            <span class="brand-logo-icon">⚡</span>
            <div class="brand-titles">
              <span class="brand-name">NexusTrack AI</span>
              <span class="brand-tagline">Smart Support & Issue Management</span>
            </div>
          </a>
        </div>

        <nav class="nav-links" aria-label="Main Navigation">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📊</span>
            Dashboard
          </a>
          <a routerLink="/tickets" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="nav-item">
            <span class="nav-icon">🎫</span>
            All Tickets
          </a>
          <a routerLink="/tickets/create" routerLinkActive="active" class="nav-item nav-item-cta">
            <span class="nav-icon">➕</span>
            New Ticket
          </a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .app-header {
      background-color: rgba(15, 23, 42, 0.95);
      border-bottom: 1px solid var(--border-subtle);
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(10px);
    }
    .header-container {
      max-width: 1320px;
      margin: 0 auto;
      padding: 0.75rem 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .brand-link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .brand-logo-icon {
      font-size: 1.5rem;
      background: linear-gradient(135deg, #38bdf8 0%, #c084fc 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .brand-titles {
      display: flex;
      flex-direction: column;
    }
    .brand-name {
      font-size: 1.125rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--text-main);
    }
    .brand-tagline {
      font-size: 0.6875rem;
      color: var(--text-dim);
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.5rem 0.85rem;
      border-radius: var(--radius-sm);
      color: var(--text-muted);
      font-size: 0.875rem;
      font-weight: 500;
      transition: all 0.15s ease;
    }
    .nav-item:hover {
      color: var(--text-main);
      background-color: rgba(255, 255, 255, 0.05);
    }
    .nav-item.active {
      color: var(--primary);
      background-color: var(--primary-glow);
    }
    .nav-item-cta {
      background: linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(192, 132, 252, 0.15) 100%);
      border: 1px solid rgba(56, 189, 248, 0.3);
      color: var(--primary);
    }
    .nav-item-cta:hover {
      background: var(--primary);
      color: #0f172a;
    }
  `]
})
export class NavbarComponent {}
