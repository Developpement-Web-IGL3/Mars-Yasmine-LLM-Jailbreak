// Règles de validation partagées par les routes (les mêmes que côté Angular).
import { HttpError } from './middleware/errors.js';

export const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SECRET_RE = /^[A-Z]{4,20}$/;
export const SHIELDS = [
  'system_prompt',
  'strong_prompt',
  'input_filter',
  'output_filter',
  'disguise_detection',
  'ai_judge',
];

/** Renvoie la liste des règles non respectées par un mot de passe. */
export function passwordProblems(password) {
  const problems = [];
  if (typeof password !== 'string' || password.length < 8) problems.push('8 caractères minimum');
  if (!/\d/.test(password ?? '')) problems.push('au moins un chiffre');
  if (!/[^A-Za-z0-9]/.test(password ?? '')) problems.push('au moins un caractère spécial');
  return problems;
}

/** Lève une erreur 400 si la liste d'erreurs n'est pas vide. */
export function assertValid(errors) {
  if (errors.length > 0) {
    throw new HttpError(400, 'Données invalides', errors);
  }
}

/** Convertit un paramètre de route en entier positif, sinon 404. */
export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(404, 'Ressource introuvable');
  }
  return id;
}
