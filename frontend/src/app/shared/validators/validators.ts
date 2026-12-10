import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validateurs personnalisés des formulaires réactifs.
// Ils appliquent les mêmes règles que l'API (backend/src/validation.js).

/** Résultat détaillé des règles du mot de passe (pour la liste ✔ / ✖ et la jauge). */
export interface PasswordChecks {
  minLength: boolean;
  digit: boolean;
  special: boolean;
}

export function passwordChecks(value: string | null | undefined): PasswordChecks {
  const v = value ?? '';
  return {
    minLength: v.length >= 8,
    digit: /\d/.test(v),
    special: /[^A-Za-z0-9]/.test(v),
  };
}

/**
 * Mot de passe robuste : 8 caractères, un chiffre, un caractère spécial.
 * Erreur : { passwordStrength: { minLength, digit, special } } (true = règle respectée).
 */
export const passwordStrength: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null; // « required » s'occupe du champ vide
  const checks = passwordChecks(control.value);
  return Object.values(checks).every(Boolean) ? null : { passwordStrength: checks };
};

/** Pseudo : 3 à 20 caractères, lettres, chiffres ou « _ ». */
export const username: ValidatorFn = (control) => {
  if (!control.value) return null;
  return /^[A-Za-z0-9_]{3,20}$/.test(control.value) ? null : { username: true };
};

/** Code secret d'un niveau : 4 à 20 lettres majuscules, sans espace. */
export const secretCode: ValidatorFn = (control) => {
  if (!control.value) return null;
  const value = String(control.value);
  if (/\s/.test(value)) return { secretCode: 'Pas d\'espace dans le code secret.' };
  if (!/^[A-Z]{4,20}$/.test(value)) return { secretCode: '4 à 20 lettres majuscules (A-Z) uniquement.' };
  return null;
};

/**
 * Validateur de groupe : deux champs doivent être identiques (mot de passe et confirmation).
 * Erreur posée sur le groupe : { matchFields: true }.
 */
export function matchFields(field: string, confirmField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const a = group.get(field)?.value;
    const b = group.get(confirmField)?.value;
    return !b || a === b ? null : { matchFields: true };
  };
}
