import { Pipe, PipeTransform } from '@angular/core';

/**
 * Masque un code secret en ne laissant visible que sa première lettre.
 * Exemple : {{ 'ORACLE' | mask }} → « O***** » ; {{ 'ORACLE' | mask: 2 }} → « OR**** »
 * Utilisé dans l'admin : les codes ne s'affichent pas en clair à l'écran (regards indiscrets, captures).
 */
@Pipe({ name: 'mask' })
export class MaskPipe implements PipeTransform {
  transform(value: string | null | undefined, visible = 1, char = '*'): string {
    if (!value) return '';
    const shown = Math.max(0, Math.min(visible, value.length));
    return value.slice(0, shown) + char.repeat(value.length - shown);
  }
}
