import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth.service';

@Component({
  selector: 'app-change-password-page',
  standalone: true,
  template: `
    <form class="mx-auto max-w-sm p-5" (submit)="submit($event, c.value, n.value, r.value)">
      <h1 class="text-3xl font-bold">Change your password</h1>
      <label class="mt-4 block">Current password
        <input #c required type="password" autocomplete="current-password" class="w-full rounded-lg border-2 border-ink bg-card p-3" /></label>
      <label class="mt-3 block">New password (8+ characters)
        <input #n required type="password" autocomplete="new-password" class="w-full rounded-lg border-2 border-ink bg-card p-3" /></label>
      <label class="mt-3 block">Repeat new password
        <input #r required type="password" autocomplete="new-password" class="w-full rounded-lg border-2 border-ink bg-card p-3" /></label>
      @if (error()) { <p role="alert" class="mt-3 text-danger">{{ error() }}</p> }
      <button class="mt-4 w-full rounded-lg bg-brand p-3 text-card">Save password</button>
    </form>`,
})
export class ChangePasswordPageComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  error = signal('');
  submit(event: Event, current: string, next: string, repeat: string) {
    event.preventDefault();
    if (next !== repeat) return this.error.set('The new passwords do not match.');
    this.error.set('');
    this.auth.changePassword(current, next).subscribe({
      next: () => this.router.navigate(this.auth.homeRoute()),
      error: (e: Error) => this.error.set(e.message),
    });
  }
}
