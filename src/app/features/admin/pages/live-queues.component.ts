import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, timer } from 'rxjs';
import { AdminService } from '@app/core/services/admin.service';
import { DurationPipe } from '@app/shared/pipes/duration.pipe';

@Component({
  selector: 'app-live-queues',
  standalone: true,
  imports: [DurationPipe],
  template: `
    <h1 class="text-2xl font-bold">Live queues</h1>
    <table class="mt-3 w-full text-left">
      <thead><tr><th>Station</th><th>Waiting</th><th>In service</th><th>Longest wait</th></tr></thead>
      <tbody>
        @for (s of stations(); track s.code) {
          <tr class="border-t">
            <td class="py-2">{{ s.name }}</td><td>{{ s.waiting }}</td><td>{{ s.active }}</td>
            <td>{{ s.oldestWaitingAt ? ((now() - s.oldestWaitingAt.getTime()) / 1000 | duration) : '–' }}</td>
          </tr>
        }
      </tbody>
    </table>`,
})
export class LiveQueuesComponent {
  stations = toSignal(inject(AdminService).overview(), { initialValue: [] });
  now = toSignal(timer(0, 15_000).pipe(map(() => Date.now())), { initialValue: Date.now() });
}
