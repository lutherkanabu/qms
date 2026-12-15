import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { TrackingService } from '@app/core/services/tracking.service';

@Component({
  selector: 'app-tracker-page',
  standalone: true,
  imports: [DatePipe],
  template: `
    <main class="mx-auto max-w-md p-5 text-center" aria-live="polite">
      @if (state(); as s) {
        @if (s.tracking; as t) {
          <p>Your ticket</p>
          <h1 class="text-5xl font-bold">{{ t.number }}</h1>
          @if (t.closed) {
            <p class="mt-6 text-2xl">Your visit is complete.</p>
          } @else {
            @for (stop of t.stops; track stop.code) {
              <section class="mt-5 rounded-xl p-5"
                [class]="stop.status === 'called' ? 'bg-signal' : 'bg-card'">
                <h2 class="text-xl font-bold">{{ stop.name }}</h2>
                @switch (stop.status) {
                  @case ('waiting') {
                    @if (stop.ahead) {
                      <p class="text-6xl font-bold">{{ stop.ahead }}</p>
                      <p>{{ stop.ahead === 1 ? 'person' : 'people' }} ahead of you</p>
                    } @else { <p class="text-3xl font-bold">You are next</p> }
                  }
                  @case ('called') { <p class="text-3xl font-bold">It is your turn. Please go now.</p> }
                  @case ('in_service') { <p>You are being attended to.</p> }
                  @case ('blocked') { <p>This opens after your other steps.</p> }
                  @case ('skipped') { <p>You missed your call. Please see a staff member.</p> }
                  @case ('done') { <p>This step is done. Staff will direct you.</p> }
                }
              </section>
            }
          }
          <p class="mt-4 text-sm">Last updated {{ t.updatedAt | date: 'shortTime' }}</p>
        } @else {
          <p role="alert" class="text-xl">We could not find this ticket for today. Please ask a staff member.</p>
        }
      } @else { <p>Finding your ticket…</p> }
    </main>`,
})
export class TrackerPageComponent {
  private service = inject(TrackingService);
  state = toSignal(inject(ActivatedRoute).paramMap.pipe(
    switchMap(params => this.service.watch(params.get('token') ?? '').pipe(
      map(tracking => ({ tracking })),
      catchError(() => of({ tracking: null })),
    )),
  ));
}
