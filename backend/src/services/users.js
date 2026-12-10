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
