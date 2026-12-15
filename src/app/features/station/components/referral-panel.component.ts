import { Component, computed, input, output, signal } from '@angular/core';
import { ConsultationRequest, ReferralOption } from '@app/core/models/staff.model';

@Component({
  selector: 'app-referral-panel',
  standalone: true,
  template: `
    <fieldset class="mt-4">
      <legend class="font-bold">Send patient to (tick all that apply)</legend>
      @for (o of options(); track o.code) {
        <label class="mr-4 inline-block py-2">
          <input type="checkbox" [checked]="selected().includes(o.code)" (change)="toggle(o.code)" /> {{ o.name }}</label>
      }
      @if (hasTests()) {
        <label class="block py-2">
          <input type="checkbox" [checked]="review()" (change)="review.set(!review())" /> Return to me for review after tests</label>
      }
    </fieldset>
    <p class="text-sm">With nothing ticked, no new referrals are added.</p>
    <button class="mt-2 rounded-lg bg-brand p-3 text-card" [disabled]="busy()" (click)="submit()">Finish consultation</button>`,
})
export class ReferralPanelComponent {
  options = input.required<ReferralOption[]>();
  busy = input(false);
  finish = output<ConsultationRequest>();
  selected = signal<string[]>([]);
  review = signal(false);
  hasTests = computed(() => this.selected().some(c => c === 'LAB' || c === 'RAD'));
  toggle(code: string) {
    this.selected.update(s => s.includes(code) ? s.filter(c => c !== code) : [...s, code]);
  }
  submit() {
    this.finish.emit({ referrals: this.selected(), return_for_review: this.hasTests() && this.review() });
  }
}
