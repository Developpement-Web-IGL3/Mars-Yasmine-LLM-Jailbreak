import pg from 'pg';
import { config } from '../config.js';

// Pool de connexions PostgreSQL : les connexions sont réutilisées entre les requêtes.
export const pool = new pg.Pool({ connectionString: config.databaseUrl });

/** Exécute une requête paramétrée ($1, $2…) : protège contre l'injection SQL. */
export function query(text, params) {
  return pool.query(text, params);
}
