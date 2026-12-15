import { Routes } from '@angular/router';
import { adminGuard, signedInGuard, stationGuard } from './core/guards/access.guard';

export const routes: Routes = [
  { path: 'intake', loadComponent: () => import('./features/intake/pages/intake-page.component').then(m => m.IntakePageComponent) },
  { path: 'track/:token', loadComponent: () => import('./features/tracker/pages/tracker-page.component').then(m => m.TrackerPageComponent) },
  { path: 'login', loadComponent: () => import('./features/auth/pages/login-page.component').then(m => m.LoginPageComponent) },
  { path: 'station/:code', canActivate: [stationGuard], loadComponent: () => import('./features/station/pages/station-console.component').then(m => m.StationConsoleComponent) },
  { path: 'change-password', canActivate: [signedInGuard], loadComponent: () => import('./features/auth/pages/change-password-page.component').then(m => m.ChangePasswordPageComponent) },
  {
    path: 'admin', canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/pages/admin-shell.component').then(m => m.AdminShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'queues' },
      { path: 'queues', loadComponent: () => import('./features/admin/pages/live-queues.component').then(m => m.LiveQueuesComponent) },
      { path: 'lookup', loadComponent: () => import('./features/admin/pages/ticket-lookup.component').then(m => m.TicketLookupComponent) },
      { path: 'reports', loadComponent: () => import('./features/admin/pages/tat-report.component').then(m => m.TatReportComponent) },
      { path: 'staff', loadComponent: () => import('./features/admin/pages/staff-list.component').then(m => m.StaffListComponent) },
    ],
  },
  { path: '**', redirectTo: 'intake' },
];
