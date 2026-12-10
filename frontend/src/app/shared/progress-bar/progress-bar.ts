import { Component, Input } from '@angular/core';

/**
 * Barre de progression en cases (ex. 3/8). Réutilisée sur la page Niveaux et la fiche joueur.
 */
@Component({
  selector: 'app-progress-bar',
  template: `
    @if (label) {
      <div class="head">
        <span>{{ label }}</span>
        <span class="count">{{ value }}/{{ total }}</span>
      </div>
    }
    <div
      class="bar"
      role="progressbar"
      [attr.aria-valuenow]="value"
      aria-valuemin="0"
      [attr.aria-valuemax]="total"
      [attr.aria-label]="label || 'Progression'"
    >
      @for (cell of cells(); track $index) {
        <span [class.on]="cell"></span>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .head { display: flex; justify-content: space-between; font-family: var(--font-pixel); font-size: 10px;
            color: var(--text-2); margin-bottom: 8px; text-transform: uppercase; }
    .count { color: var(--green); }
    .bar { display: flex; gap: 4px; background: var(--black); border: 4px solid var(--black); }
    .bar span { flex: 1; height: 16px; min-width: 18px; background: var(--header); }
    .bar span.on { background: var(--green); }
  `,
})
export class ProgressBar {
  @Input() value = 0;
  @Input() total = 0;
  @Input() label = '';

  protected cells(): boolean[] {
    return Array.from({ length: this.total }, (_, i) => i < this.value);
  }
}
