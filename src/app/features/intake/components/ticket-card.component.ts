import { DatePipe } from '@angular/common';
import { Component, effect, input, output, signal } from '@angular/core';
import { toDataURL } from 'qrcode';
import { Ticket } from '@app/core/models/ticket.model';

@Component({
  selector: 'app-ticket-card',
  standalone: true,
  imports: [DatePipe],
  template: `
    @if (urgent()) {
      <p role="alert" class="mb-4 rounded-lg bg-signal p-4 text-xl font-bold print:hidden">
        Please tell a nurse or staff member about your symptoms now. Do not wait for your number.
      </p>
    }
    <article class="rounded-xl border-2 border-dashed border-ink bg-card p-6 text-center">
      <p>Your ticket number</p>
      <p class="text-6xl font-bold">{{ ticket().number }}</p>
      <p>{{ ticket().createdAt | date: 'medium' }}</p>
      @if (qr()) { <img class="mx-auto" [src]="qr()" alt="QR code to track your place in line" /> }
      <p>Scan to track your place in line</p>
      <a class="text-sm underline print:hidden" [href]="ticket().trackingUrl" target="_blank">Open tracking link</a>
    </article>
    <div class="mt-4 flex gap-3 print:hidden">
      <button class="min-h-14 flex-1 rounded-lg bg-brand text-lg text-card" (click)="print()">Print ticket</button>
      <button class="min-h-14 flex-1 rounded-lg border-2 border-brand text-lg" (click)="done.emit()">Done</button>
    </div>`,
})
export class TicketCardComponent {
  ticket = input.required<Ticket>();
  urgent = input(false);
  done = output<void>();
  qr = signal('');
  constructor() {
    effect(() => { toDataURL(this.ticket().trackingUrl, { width: 220 }).then(url => this.qr.set(url)); });
  }
  print() { window.print(); }
}
