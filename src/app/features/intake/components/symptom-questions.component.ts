import { Component, input, output } from '@angular/core';
import { SYMPTOMS, SymptomAnswers, SymptomCode } from '@app/core/models/ticket.model';

@Component({
  selector: 'app-symptom-questions',
  standalone: true,
  template: `
    <h2 class="text-xl font-bold">Do you have any of these now?</h2>
    @for (s of symptoms; track s.code) {
      <fieldset class="mt-3 flex items-center justify-between gap-3">
        <legend class="sr-only">{{ s.label }}</legend>
        <span class="text-lg">{{ s.label }}</span>
        <span class="flex gap-2">
          @for (option of [true, false]; track option) {
            <button type="button" class="min-h-14 w-20 rounded-lg border-2 border-brand text-lg"
              [class]="answers()[s.code] === option ? 'bg-brand text-card' : 'bg-card'"
              [attr.aria-pressed]="answers()[s.code] === option"
              (click)="answered.emit({ code: s.code, value: option })">{{ option ? 'Yes' : 'No' }}</button>
          }
        </span>
      </fieldset>
    }`,
})
export class SymptomQuestionsComponent {
  readonly symptoms = SYMPTOMS;
  answers = input.required<SymptomAnswers>();
  answered = output<{ code: SymptomCode; value: boolean }>();
}
