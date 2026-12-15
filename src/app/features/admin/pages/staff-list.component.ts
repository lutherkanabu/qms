import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { AdminService } from '@app/core/services/admin.service';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  template: `
    <h1 class="text-2xl font-bold">Staff</h1>
    @if (issued(); as i) {
      <p role="status" class="mt-3 rounded-lg bg-signal p-3">
        Temporary password for <strong>{{ i.username }}</strong>: <strong>{{ i.password }}</strong>.
        Shown once. Give it to them in person; they must change it at next sign-in.</p>
    }
    @if (error()) { <p role="alert" class="mt-3 text-danger">{{ error() }}</p> }
    <table class="mt-3 w-full text-left">
      <thead><tr><th>Username</th><th>Role</th><th>Stations</th><th></th></tr></thead>
      <tbody>
        @for (u of users(); track u.username) {
          <tr class="border-t">
            <td class="py-2">{{ u.username }} @if (u.mustChange) { <small>(must change password)</small> }</td>
            <td>{{ u.role }}</td><td>{{ u.stations }}</td>
            <td>
              @if (confirming() === u.username) {
                <button class="underline" (click)="reset(u.username)">Confirm reset</button>
                <button class="ml-2 underline" (click)="confirming.set(null)">Cancel</button>
              } @else { <button class="underline" (click)="confirming.set(u.username)">Reset password</button> }
            </td>
          </tr>
        }
      </tbody>
    </table>`,
})
export class StaffListComponent {
  private admin = inject(AdminService);
  private refresh = signal(0);
  users = toSignal(toObservable(this.refresh).pipe(switchMap(() => this.admin.staff())), { initialValue: [] });
  confirming = signal<string | null>(null);
  issued = signal<{ username: string; password: string } | null>(null);
  error = signal('');
  reset(username: string) {
    this.confirming.set(null);
    this.error.set('');
    this.admin.resetPassword(username).subscribe({
      next: password => { this.issued.set({ username, password }); this.refresh.update(n => n + 1); },
      error: (e: Error) => this.error.set(e.message),
    });
  }
}
