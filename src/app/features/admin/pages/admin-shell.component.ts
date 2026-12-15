import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '@app/core/services/auth.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="flex flex-wrap items-center gap-4 bg-ink p-3 text-card">
      <strong>Admin</strong>
      @for (l of links; track l.path) {
        <a [routerLink]="l.path" routerLinkActive="font-bold underline">{{ l.label }}</a>
      }
      <button class="ml-auto underline" (click)="logout()">Sign out</button>
    </header>
    <main class="mx-auto max-w-4xl p-5"><router-outlet /></main>`,
})
export class AdminShellComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  links = [
    { path: 'queues', label: 'Live queues' }, { path: 'lookup', label: 'Ticket lookup' },
    { path: 'reports', label: 'TAT report' }, { path: 'staff', label: 'Staff' },
  ];
  logout() { this.auth.logout().subscribe(() => this.router.navigateByUrl('/login')); }
}
