import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { COLORS } from '@app/core/theme/colors.tokens';

@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet], template: '<router-outlet />' })
export class AppComponent {
  constructor() {
    for (const [name, value] of Object.entries(COLORS))
      document.documentElement.style.setProperty(`--${name}`, value);
  }
}
