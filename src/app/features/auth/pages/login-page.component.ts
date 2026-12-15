import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  template: `
    <form class="mx-auto max-w-sm p-5" (submit)="submit($event, u.value, p.value)">
      <h1 class="text-3xl font-bold">Staff sign in</h1>
      <label class="mt-4 block">Username
        <input #u required autocomplete="username" class="w-full rounded-lg border-2 border-ink bg-card p-3" /></label>
      <label class="mt-3 block">Password
        <input #p required type="password" autocomplete="current-password" class="w-full rounded-lg border-2 border-ink bg-card p-3" /></label>
      @if (error()) { <p role="alert" class="mt-3 text-danger">{{ error() }}</p> }
      <button class="mt-4 w-full rounded-lg bg-brand p-3 text-card">Sign in</button>
    </form>`,
})
export class LoginPageComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  error = signal('');
  submit(event: Event, username: string, password: string) {
    event.preventDefault();
    this.error.set('');
    this.auth.login(username.trim(), password).subscribe({
      next: () => this.router.navigate(this.auth.homeRoute()),
      error: (e: Error) => this.error.set(e.message),
    });
  }
}
