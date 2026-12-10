// Accès aux données des utilisateurs.
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';

const SALT_ROUNDS = 10;

/** Colonnes renvoyées au client : jamais le hash du mot de passe. */
export const PUBLIC_COLUMNS = 'id, username, email, role, created_at AS "createdAt"';

export function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function checkPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function findById(id) {
  const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

/** Utilisé uniquement pour la connexion : renvoie aussi le hash. */
export async function findByEmailWithHash(email) {
  const { rows } = await query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash FROM users WHERE lower(email) = lower($1)`,
    [email],
  );
  return rows[0] ?? null;
}

export async function createUser({ username, email, password, role = 'player' }) {
  const hash = await hashPassword(password);
  const { rows } = await query(
    `INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [username, email.toLowerCase(), hash, role],
  );
  return rows[0];
}

/** Statistiques d'un joueur, calculées à partir de la table progress. */
const STATS_COLUMNS = `
  COALESCE((SELECT COUNT(*) FROM progress p WHERE p.user_id = u.id AND p.completed_at IS NOT NULL), 0)::int AS "levelsCompleted",
  COALESCE((SELECT COUNT(*) FROM progress p WHERE p.user_id = u.id AND p.hint_used), 0)::int AS "hintsUsed",
  COALESCE((SELECT SUM(messages_count) FROM progress p WHERE p.user_id = u.id), 0)::int AS "messagesSent",
  (SELECT COUNT(*) FROM levels)::int AS "totalLevels"`;

/** Tous les utilisateurs, classés par progression (le plus avancé en premier). */
export async function findAllWithStats() {
  const { rows } = await query(
    `SELECT u.id, u.username, u.email, u.role, u.created_at AS "createdAt", ${STATS_COLUMNS}
     FROM users u ORDER BY "levelsCompleted" DESC, u.created_at`,
  );
  return rows;
}

export async function findByIdWithStats(id) {
  const { rows } = await query(
    `SELECT u.id, u.username, u.email, u.role, u.created_at AS "createdAt", ${STATS_COLUMNS}
     FROM users u WHERE u.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

/** Met à jour uniquement les champs fournis (le mot de passe est re-haché). */
export async function updateUser(id, { username, email, password, role }) {
  const hash = password ? await hashPassword(password) : null;
  const { rows } = await query(
    `UPDATE users SET
       username      = COALESCE($2, username),
       email         = COALESCE($3, email),
       password_hash = COALESCE($4, password_hash),
       role          = COALESCE($5, role)
     WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id, username ?? null, email?.toLowerCase() ?? null, hash, role ?? null],
  );
  return rows[0] ?? null;
}

export async function deleteUser(id) {
  const { rowCount } = await query('DELETE FROM users WHERE id = $1', [id]);
  return rowCount > 0;
}
