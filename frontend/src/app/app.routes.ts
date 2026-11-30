import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/templates/main-layout.component.js').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.page.js').then((m) => m.DashboardPageComponent),
        title: 'Operations Dashboard | NexusTrack AI'
      },
      {
        path: 'tickets',
        loadComponent: () =>
          import('./pages/ticket-list/ticket-list.page.js').then((m) => m.TicketListPageComponent),
        title: 'All Tickets | NexusTrack AI'
      },
      {
        path: 'tickets/create',
        loadComponent: () =>
          import('./pages/ticket-create/ticket-create.page.js').then((m) => m.TicketCreatePageComponent),
        title: 'New Support Ticket | NexusTrack AI'
      },
      {
        path: 'tickets/:id',
        loadComponent: () =>
          import('./pages/ticket-detail/ticket-detail.page.js').then((m) => m.TicketDetailPageComponent),
        title: 'Ticket Details | NexusTrack AI'
      },
      {
        path: 'tickets/:id/edit',
        loadComponent: () =>
          import('./pages/ticket-edit/ticket-edit.page.js').then((m) => m.TicketEditPageComponent),
        title: 'Edit Ticket | NexusTrack AI'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
