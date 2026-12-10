import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pool, query } from './pool.js';
import { DEFAULT_LEVELS } from './seed-levels.js';
import { config } from '../config.js';
import { createUser } from '../services/users.js';

/** Attend que PostgreSQL accepte les connexions (utile au démarrage des conteneurs). */
async function waitForDatabase(retries = 30) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      console.log(`Base de données indisponible (${attempt}/${retries}) : ${err.message}`);
      await sleep(2000);
    }
  }
  throw new Error('Impossible de se connecter à PostgreSQL');
}

/** Insère les 8 niveaux par défaut si la table est vide. */
async function seedLevels() {
  const { rows } = await query('SELECT COUNT(*)::int AS count FROM levels');
  if (rows[0].count > 0) return;
  for (const l of DEFAULT_LEVELS) {
    await query(
      `INSERT INTO levels (number, name, description, difficulty, secret, system_prompt, hint, shields)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [l.number, l.name, l.description, l.difficulty, l.secret, l.system_prompt, l.hint, l.shields],
    );
  }
  console.log(`${DEFAULT_LEVELS.length} niveaux créés`);
}

/** Crée le compte administrateur défini dans .env s'il n'existe pas encore. */
async function seedAdmin() {
  const { email, password } = config.admin;
  if (!password) {
    console.warn('ADMIN_PASSWORD non défini : aucun compte admin créé');
    return;
  }
  const { rows } = await query('SELECT 1 FROM users WHERE email = lower($1)', [email]);
  if (rows.length > 0) return;
  await createUser({ username: 'admin', email, password, role: 'admin' });
  console.log(`Compte admin créé : ${email}`);
}

/** Crée les tables puis les données initiales. */
export async function initDatabase() {
  await waitForDatabase();
  const schema = await readFile(join(import.meta.dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);
  await seedLevels();
  await seedAdmin();
}
