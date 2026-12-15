import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { AdminService } from '@app/core/services/admin.service';
import { DurationPipe } from '@app/shared/pipes/duration.pipe';

@Component({
  selector: 'app-tat-report',
  standalone: true,
  imports: [DurationPipe],
  template: `
    <h1 class="text-2xl font-bold">Turnaround time</h1>
    <label class="mt-3 block">Date
      <input type="date" class="ml-2 rounded-lg border-2 border-ink bg-card p-2" [value]="date()"
        (change)="date.set($any($event.target).value)" /></label>
    @if (report(); as r) {
      <p class="mt-4">Closed visits: <strong>{{ r.closedTickets }}</strong> · Average total visit:
        <strong>{{ r.avgTotal | duration }}</strong></p>
      <table class="mt-3 w-full text-left">
        <thead><tr><th>Station</th><th>Completed</th><th>Avg wait</th><th>Avg service</th></tr></thead>
        <tbody>
          @for (s of r.stations; track s.code) {
            <tr class="border-t"><td class="py-2">{{ s.name }}</td><td>{{ s.visits }}</td>
              <td>{{ s.avgWait | duration }}</td><td>{{ s.avgService | duration }}</td></tr>
          } @empty { <tr><td colspan="4" class="py-2">No activity on this date.</td></tr> }
        </tbody>
      </table>
    } @else if (report() === null) { <p role="alert" class="mt-4 text-danger">Could not load the report.</p>
    } @else { <p class="mt-4">Loading…</p> }`,
})
export class TatReportComponent {
  private admin = inject(AdminService);
  date = signal(new Date().toLocaleDateString('sv'));
  report = toSignal(toObservable(this.date).pipe(
    switchMap(d => this.admin.tat(d).pipe(catchError(() => of(null))))));
}
