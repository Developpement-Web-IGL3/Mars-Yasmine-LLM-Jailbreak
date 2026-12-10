// Configuration centralisée : toutes les valeurs viennent des variables d'environnement.
// Aucun secret n'est écrit dans le code.

import { randomBytes } from 'node:crypto';

/**
 * Clé de signature des JWT. Si JWT_SECRET n'est pas fourni, une clé aléatoire est générée
 * au démarrage : le projet se lance sans .env et aucun secret n'est écrit dans le dépôt
 * (les sessions sont alors perdues à chaque redémarrage de l'API).
 */
const jwtSecret =
  process.env.JWT_SECRET ||
  (console.warn('JWT_SECRET absent : clé aléatoire générée pour cette exécution'),
  randomBytes(48).toString('hex'));

export const config = {
  port: Number(process.env.PORT ?? 5000),
  databaseUrl: process.env.DATABASE_URL ?? '',
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  },
  admin: {
    email: process.env.ADMIN_EMAIL ?? 'admin@ctf.local',
    password: process.env.ADMIN_PASSWORD ?? '',
  },
  ollama: {
    url: process.env.OLLAMA_URL ?? 'http://localhost:11434',
    model: process.env.OLLAMA_MODEL ?? 'qwen2.5:1.5b',
    timeoutMs: Number(process.env.OLLAMA_TIMEOUT_MS ?? 120000),
  },
};
