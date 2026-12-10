import { Pipe, PipeTransform } from '@angular/core';

/**
 * Affiche une difficulté sous forme d'étoiles.
 * Exemple : {{ 2 | stars }} → « ★★☆☆☆ »
 */
@Pipe({ name: 'stars' })
export class StarsPipe implements PipeTransform {
  transform(value: number | null | undefined, max = 5): string {
    const n = Math.max(0, Math.min(max, Math.round(value ?? 0)));
    return '★'.repeat(n) + '☆'.repeat(max - n);
  }
}
