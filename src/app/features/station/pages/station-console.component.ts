import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, finalize, switchMap } from 'rxjs';
import { ActionResultDto, ConsultationRequest, VisitAction } from '@app/core/models/staff.model';
import { AuthService } from '@app/core/services/auth.service';
import { StationService } from '@app/core/services/station.service';
import { ReferralPanelComponent } from '../components/referral-panel.component';

@Component({
  selector: 'app-station-console',
  standalone: true,
  imports: [DatePipe, RouterLink, ReferralPanelComponent],
  template: `
    <main class="mx-auto max-w-2xl p-5">
      <header class="flex justify-between gap-3">
        <h1 class="text-2xl font-bold">{{ queue()?.name }}</h1>
        <button class="underline" (click)="logout()">Sign out</button>
      </header>
      @if ((auth.user()?.station_codes?.length ?? 0) > 1) {
        <nav class="mt-2 flex gap-4">
          @for (c of auth.user()!.station_codes; track c) { <a class="underline" [routerLink]="['/station', c]">{{ c }}</a> }
        </nav>
      }
      @if (notice()) { <p role="status" class="mt-3 rounded-lg border-2 border-brand p-3">{{ notice() }}</p> }
      @if (error()) { <p role="alert" class="mt-3 text-danger">{{ error() }}</p> }

      @if (flagged()) {
        <p role="alert" class="mt-3 rounded-lg bg-signal p-3 font-bold">{{ flagged() }} waiting patient(s) reported symptoms. Check on them now.</p>
      }

      <section class="mt-4 rounded-xl bg-card p-5">
        @if (mine(); as m) {
          <p class="text-5xl font-bold">{{ m.number }}</p>
          @if (m.isReview) { <p class="font-bold">Returning for review</p> }
          @if (m.source) { <p>{{ m.source }}</p> }
          @if (m.alsoDue) { <p>Also due: {{ m.alsoDue }}</p> }
          @if (m.flags) { <p class="bg-signal p-2">Reported: {{ m.flags }}</p> }
          <div class="mt-3 flex gap-3">
            @if (m.status === 'called') {
              <button class="rounded-lg bg-brand p-3 text-card" [disabled]="busy()" (click)="act(m.id, 'start')">Patient arrived</button>
              <button class="rounded-lg border-2 border-brand p-3" [disabled]="busy()" (click)="act(m.id, 'skip')">No show</button>
            } @else if (!queue()?.isConsultation) {
              <button class="rounded-lg bg-brand p-3 text-card" [disabled]="busy()" (click)="act(m.id, 'complete')">{{ queue()?.doneLabel }}</button>
            }
          </div>
          @if (m.status === 'in_service' && queue()?.isConsultation) {
            <app-referral-panel [options]="queue()!.options" [busy]="busy()" (finish)="consult(m.id, $event)" />
          }
        } @else {
          <button class="w-full rounded-lg bg-ink p-4 text-xl text-card disabled:opacity-40"
            [disabled]="busy() || !canCall()" (click)="callNext()">Call next patient</button>
        }
      </section>

      <h2 class="mt-5 font-bold">Waiting ({{ waiting().length }})</h2>
      <ol>
        @for (e of waiting(); track e.id) {
          <li class="flex justify-between border-b py-2"><span>{{ e.number }}
            @if (e.source) { <small>{{ e.source }}</small> }
            @if (e.isReview) { <strong>(review)</strong> }
            @if (e.busyAt) { <em>(now at {{ e.busyAt }})</em> }
            @if (e.flags) { <span class="bg-signal px-1">{{ e.flags }}</span> }
          </span><span>since {{ e.queuedAt | date: 'shortTime' }}</span></li>
        } @empty { <li>No one is waiting.</li> }
      </ol>
      @if (skipped().length) {
        <h2 class="mt-5 font-bold">Missed their call</h2>
        @for (e of skipped(); track e.id) {
          <p class="flex justify-between py-2">{{ e.number }}
            <button class="underline" [disabled]="busy()" (click)="act(e.id, 'requeue')">Return to queue</button></p>
        }
      }
    </main>`,
})
export class StationConsoleComponent {
  private stations = inject(StationService);
  auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  queue = toSignal(this.route.paramMap.pipe(switchMap(p => this.stations.watch(p.get('code') ?? ''))));
  private entries = computed(() => this.queue()?.entries ?? []);
  waiting = computed(() => this.entries().filter(e => e.status === 'waiting'));
  skipped = computed(() => this.entries().filter(e => e.status === 'skipped'));
  mine = computed(() => this.entries().find(e =>
    e.servedBy === this.auth.user()?.username && (e.status === 'called' || e.status === 'in_service')));
  flagged = computed(() => this.waiting().filter(e => e.flags).length);
  canCall = computed(() => this.waiting().some(e => !e.busyAt));
  notice = signal('');
  busy = signal(false);
  error = signal('');

  callNext() { this.run(this.stations.callNext(this.route.snapshot.paramMap.get('code') ?? '')); }
  act(id: string, action: VisitAction) { this.run(this.stations.act(id, action)); }
  consult(id: string, body: ConsultationRequest) { this.run(this.stations.consult(id, body)); }
  logout() { this.auth.logout().subscribe(() => this.router.navigateByUrl('/login')); }

  private run(request: Observable<ActionResultDto | null>) {
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    request.pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: r => { if (r) this.notice.set(r.closed ? `${r.ticket_number}: visit closed.`
          : `${r.ticket_number}: next is ${r.next_stations.join(', ')}.`); },
        error: (e: Error) => this.error.set(e.message),
      });
  }
}
