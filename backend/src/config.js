// Configuration centralisée : toutes les valeurs viennent des variables d'environnement.
// Aucun secret n'est écrit dans le code.

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable d'environnement manquante : ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 5000),
  databaseUrl: process.env.DATABASE_URL ?? '',
  jwt: {
    get secret() {
      return required('JWT_SECRET');
    },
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
