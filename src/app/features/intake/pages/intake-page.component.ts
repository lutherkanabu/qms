import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { DepartmentDto, SYMPTOMS, SymptomAnswers, SymptomCode, Ticket } from '@app/core/models/ticket.model';
import { TicketService } from '@app/core/services/ticket.service';
import { SymptomQuestionsComponent } from '../components/symptom-questions.component';
import { TicketCardComponent } from '../components/ticket-card.component';

@Component({
  selector: 'app-intake-page',
  standalone: true,
  imports: [SymptomQuestionsComponent, TicketCardComponent],
  template: `
    <main class="mx-auto max-w-xl p-5">
      @if (ticket(); as t) {
        <app-ticket-card [ticket]="t" [urgent]="urgent()" (done)="reset()" />
      } @else {
        <h1 class="text-3xl font-bold">Get your queue ticket</h1>
        <label class="mt-5 block text-xl font-bold" for="phone">Phone number</label>
        <input id="phone" type="tel" inputmode="tel" autocomplete="off" placeholder="0712 345 678"
          class="mt-2 w-full rounded-lg border-2 border-ink bg-card p-4 text-2xl"
          [value]="phone()" (input)="phone.set($any($event.target).value)" />
        @if (phone() && !phoneValid()) { <p class="text-danger">Enter a valid phone number.</p> }

        <h2 class="mt-5 text-xl font-bold">Where are you going?</h2>
        <div class="mt-2 grid grid-cols-2 gap-3">
          @for (d of departments(); track d.code) {
            <button type="button" class="min-h-16 rounded-lg border-2 border-brand text-lg"
              [class]="department()?.code === d.code ? 'bg-brand text-card' : 'bg-card'"
              [attr.aria-pressed]="department()?.code === d.code"
              (click)="choose(d)">{{ d.name }}</button>
          } @empty { <p>Loading departments. If this stays, ask a staff member.</p> }
        </div>

        @if (department()?.asks_symptoms) {
          <app-symptom-questions class="mt-5 block" [answers]="answers()" (answered)="answer($event)" />
        }
        @if (error()) { <p role="alert" class="mt-4 text-danger">{{ error() }}</p> }
        <button class="mt-6 min-h-16 w-full rounded-lg bg-ink text-xl text-card disabled:opacity-40"
          [disabled]="!canSubmit()" (click)="submit()">{{ busy() ? 'Creating ticket…' : 'Get ticket' }}</button>
      }
    </main>`,
})
export class IntakePageComponent {
  private tickets = inject(TicketService);
  departments = toSignal(this.tickets.departments().pipe(catchError(() => of([]))),
    { initialValue: [] as DepartmentDto[] });
  phone = signal('');
  department = signal<DepartmentDto | null>(null);
  answers = signal<SymptomAnswers>({});
  ticket = signal<Ticket | null>(null);
  urgent = signal(false);
  busy = signal(false);
  error = signal('');

  private cleanPhone = computed(() => this.phone().replace(/\s/g, ''));
  phoneValid = computed(() => /^(\+?254|0)[17]\d{8}$/.test(this.cleanPhone()));
  canSubmit = computed(() => {
    const d = this.department();
    const answered = !d?.asks_symptoms || SYMPTOMS.every(s => this.answers()[s.code] !== undefined);
    return !!d && this.phoneValid() && answered && !this.busy();
  });

  constructor() {
    // Clear an abandoned screen so the next patient never sees these details
    effect(onCleanup => {
      const dirty = this.phone() || this.department();
      this.answers();
      if (this.busy() || (!dirty && !this.ticket())) return;
      const timer = setTimeout(() => this.reset(), this.ticket() ? 30_000 : 60_000);
      onCleanup(() => clearTimeout(timer));
    });
  }

  choose(d: DepartmentDto) { this.department.set(d); this.answers.set({}); }
  answer(a: { code: SymptomCode; value: boolean }) {
    this.answers.update(all => ({ ...all, [a.code]: a.value }));
  }
  submit() {
    if (!this.canSubmit()) return;
    const d = this.department()!;
    const symptoms = d.asks_symptoms ? (this.answers() as Record<SymptomCode, boolean>) : null;
    this.busy.set(true);
    this.error.set('');
    this.tickets.create({ phone_number: this.cleanPhone(), department_code: d.code, symptoms }).subscribe({
      next: t => {
        this.urgent.set(Object.values(symptoms ?? {}).includes(true));
        this.ticket.set(t);
        this.busy.set(false);
      },
      error: (e: Error) => { this.error.set(e.message); this.busy.set(false); },
    });
  }
  reset() {
    this.phone.set(''); this.department.set(null); this.answers.set({});
    this.ticket.set(null); this.urgent.set(false); this.error.set('');
  }
}
