import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../organisms/navbar.component.js';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-layout">
      <app-navbar />
      <main class="main-content">
        <router-outlet />
      </main>
      <footer class="app-footer">
        <p>NexusTrack AI — Production Support Platform &copy; 2026. Built with Angular Signals & Atomic Design.</p>
      </footer>
    </div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .main-content {
      flex: 1;
      max-width: 1320px;
      width: 100%;
      margin: 0 auto;
      padding: 1.5rem;
    }
    .app-footer {
      border-top: 1px solid var(--border-subtle);
      padding: 1.25rem;
      text-align: center;
      font-size: 0.75rem;
      color: var(--text-dim);
      background-color: rgba(15, 23, 42, 0.7);
    }
  `]
})
export class MainLayoutComponent {}
