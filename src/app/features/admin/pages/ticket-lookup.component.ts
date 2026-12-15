import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { TicketJourney } from '@app/core/models/admin.model';
import { AdminService } from '@app/core/services/admin.service';

@Component({
  selector: 'app-ticket-lookup',
  standalone: true,
  imports: [DatePipe],
  template: `
    <h1 class="text-2xl font-bold">Ticket lookup</h1>
    <form class="mt-3 flex gap-2" (submit)="search($event)">
      <input class="flex-1 rounded-lg border-2 border-ink bg-card p-3" placeholder="Ticket number or phone"
        aria-label="Ticket number or phone" [value]="query()" (input)="query.set($any($event.target).value)" />
      <button class="rounded-lg bg-brand px-5 text-card" [disabled]="busy()">Search</button>
    </form>
    @if (error()) { <p role="alert" class="mt-3 text-danger">{{ error() }}</p> }
    @if (results(); as list) {
      @for (t of list; track t.createdAt) {
        <section class="mt-4 rounded-xl bg-card p-4">
          <h2 class="text-xl font-bold">{{ t.number }} <small>{{ t.closed ? 'closed' : 'open' }}</small></h2>
          <p>{{ t.phone }} · {{ t.createdAt | date: 'medium' }}</p>
          <ol class="mt-2">
            @for (e of t.events; track $index) {
              <li class="border-t py-1">{{ e.at | date: 'mediumTime' }} · {{ e.station }} · {{ e.status }} · {{ e.by }}</li>
            }
          </ol>
        </section>
      } @empty { <p class="mt-4">No tickets found.</p> }
    }`,
})
export class TicketLookupComponent {
  private admin = inject(AdminService);
  query = signal('');
  results = signal<TicketJourney[] | null>(null);
  busy = signal(false);
  error = signal('');
  search(event: Event) {
    event.preventDefault();
    if (!this.query().trim()) return;
    this.busy.set(true);
    this.error.set('');
    this.admin.lookup(this.query()).subscribe({
      next: r => { this.results.set(r); this.busy.set(false); },
      error: (e: Error) => { this.error.set(e.message); this.busy.set(false); },
    });
  }
}
