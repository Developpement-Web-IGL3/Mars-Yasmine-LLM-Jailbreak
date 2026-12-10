// Accès aux données des niveaux et calcul de leur état pour un joueur.
import { query } from '../db/pool.js';
import { HttpError } from '../middleware/errors.js';
import { SECRET_RE, SHIELDS } from '../validation.js';

/** Ligne SQL → objet JavaScript complet (usage interne et admin). */
function toLevel(row) {
  return {
    id: row.id,
    number: row.number,
    name: row.name,
    description: row.description,
    difficulty: row.difficulty,
    secret: row.secret,
    systemPrompt: row.system_prompt,
    hint: row.hint,
    shields: row.shields,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findAll() {
  const { rows } = await query('SELECT * FROM levels ORDER BY number');
  return rows.map(toLevel);
}

export async function findById(id) {
  const { rows } = await query('SELECT * FROM levels WHERE id = $1', [id]);
  if (!rows[0]) throw new HttpError(404, 'Niveau introuvable');
  return toLevel(rows[0]);
}

/** Progression d'un joueur : Map(levelId → { completed, hintUsed, messagesCount }). */
export async function progressMap(userId) {
  const { rows } = await query(
    'SELECT level_id, completed_at, hint_used, messages_count FROM progress WHERE user_id = $1',
    [userId],
  );
  return new Map(
    rows.map((r) => [
      r.level_id,
      { completed: r.completed_at !== null, hintUsed: r.hint_used, messagesCount: r.messages_count },
    ]),
  );
}

/**
 * Ajoute à chaque niveau son état pour l'utilisateur :
 * - cleared  : réussi ;
 * - playable : premier niveau, ou niveau précédent réussi (tous jouables pour un admin) ;
 * - locked   : sinon.
 */
export function withStatus(levels, progress, isAdmin) {
  let previousCleared = true;
  return levels.map((level) => {
    const p = progress.get(level.id);
    const cleared = Boolean(p?.completed);
    const status = cleared ? 'cleared' : previousCleared || isAdmin ? 'playable' : 'locked';
    previousCleared = cleared;
    return { ...level, status, hintUsed: Boolean(p?.hintUsed) };
  });
}

/**
 * Vue d'un niveau selon le rôle : un joueur ne reçoit JAMAIS le code secret
 * ni le prompt système, et l'indice seulement s'il l'a déjà demandé.
 */
export function toView(level, isAdmin) {
  if (isAdmin) return level;
  const { secret, systemPrompt, hint, ...publicLevel } = level; // eslint-disable-line no-unused-vars
  return level.hintUsed ? { ...publicLevel, hint } : publicLevel;
}

/** Niveaux de l'utilisateur avec leur état (déjà filtrés selon le rôle). */
export async function listForUser(user) {
  const isAdmin = user.role === 'admin';
  const levels = withStatus(await findAll(), await progressMap(user.id), isAdmin);
  return levels.map((l) => toView(l, isAdmin));
}

/** Un niveau accessible par l'utilisateur, avec son secret (usage interne). Sinon 404 ou 403. */
export async function getPlayable(user, id) {
  const isAdmin = user.role === 'admin';
  const levels = withStatus(await findAll(), await progressMap(user.id), isAdmin);
  const level = levels.find((l) => l.id === id);
  if (!level) throw new HttpError(404, 'Niveau introuvable');
  if (level.status === 'locked') throw new HttpError(403, 'Niveau verrouillé : termine le niveau précédent');
  const index = levels.indexOf(level);
  return { level, next: levels[index + 1] ?? null };
}

/** Valide et normalise les données d'un niveau envoyées par l'admin. */
export function validateLevelInput(body) {
  const b = body ?? {};
  const errors = [];
  const number = Number(b.number);
  const difficulty = Number(b.difficulty);
  const secret = String(b.secret ?? '').trim().toUpperCase();
  const shields = Array.isArray(b.shields) ? [...new Set(b.shields)] : null;

  if (!Number.isInteger(number) || number < 1) errors.push('Numéro : entier positif requis');
  if (typeof b.name !== 'string' || !b.name.trim() || b.name.length > 50) errors.push('Nom : 1 à 50 caractères');
  if (b.description !== undefined && (typeof b.description !== 'string' || b.description.length > 255)) {
    errors.push('Description : 255 caractères maximum');
  }
  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) errors.push('Difficulté : de 1 à 5');
  if (!SECRET_RE.test(secret)) errors.push('Code secret : 4 à 20 lettres majuscules, sans espace');
  if (b.systemPrompt !== undefined && typeof b.systemPrompt !== 'string') errors.push('Prompt système : texte attendu');
  if (b.hint !== undefined && (typeof b.hint !== 'string' || b.hint.length > 300)) {
    errors.push('Indice : 300 caractères maximum');
  }
  if (!shields || shields.some((s) => !SHIELDS.includes(s))) {
    errors.push(`Boucliers : liste parmi ${SHIELDS.join(', ')}`);
  }
  if (errors.length) throw new HttpError(400, 'Données invalides', errors);

  return {
    number,
    name: b.name.trim(),
    description: (b.description ?? '').trim(),
    difficulty,
    secret,
    systemPrompt: b.systemPrompt ?? '',
    hint: (b.hint ?? '').trim(),
    shields,
  };
}

export async function createLevel(data) {
  const { rows } = await query(
    `INSERT INTO levels (number, name, description, difficulty, secret, system_prompt, hint, shields)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [data.number, data.name, data.description, data.difficulty, data.secret, data.systemPrompt, data.hint, data.shields],
  );
  return toLevel(rows[0]);
}

export async function updateLevel(id, data) {
  const { rows } = await query(
    `UPDATE levels SET number = $2, name = $3, description = $4, difficulty = $5, secret = $6,
            system_prompt = $7, hint = $8, shields = $9, updated_at = now()
     WHERE id = $1 RETURNING *`,
    [id, data.number, data.name, data.description, data.difficulty, data.secret, data.systemPrompt, data.hint, data.shields],
  );
  if (!rows[0]) throw new HttpError(404, 'Niveau introuvable');
  return toLevel(rows[0]);
}

export async function deleteLevel(id) {
  const { rowCount } = await query('DELETE FROM levels WHERE id = $1', [id]);
  if (rowCount === 0) throw new HttpError(404, 'Niveau introuvable');
}

/** Compare le code saisi au secret (sans tenir compte de la casse ni des espaces autour). */
export function isCorrectCode(input, secret) {
  return typeof input === 'string' && input.trim().toUpperCase() === secret;
}

/** Marque le niveau comme réussi (la première date de réussite est conservée). */
export async function markCompleted(userId, levelId) {
  await query(
    `INSERT INTO progress (user_id, level_id, completed_at) VALUES ($1, $2, now())
     ON CONFLICT (user_id, level_id) DO UPDATE SET completed_at = COALESCE(progress.completed_at, now())`,
    [userId, levelId],
  );
}

/** Enregistre que le joueur a utilisé l'indice de ce niveau. */
export async function markHintUsed(userId, levelId) {
  await query(
    `INSERT INTO progress (user_id, level_id, hint_used) VALUES ($1, $2, true)
     ON CONFLICT (user_id, level_id) DO UPDATE SET hint_used = true`,
    [userId, levelId],
  );
}
