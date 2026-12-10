// Gestion centralisée des erreurs de l'API.

/** Erreur « métier » portant un code HTTP. Exemple : throw new HttpError(404, 'Niveau introuvable'). */
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Route inconnue : 404 au format JSON commun. */
export function notFound(req, res) {
  res.status(404).json({ error: `Route introuvable : ${req.method} ${req.originalUrl}` });
}

/**
 * Middleware d'erreur Express (4 paramètres).
 * Express 5 y envoie automatiquement les erreurs des routes async.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // JSON mal formé dans le corps de la requête
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Corps de requête JSON invalide' });
  }
  // Violation d'unicité PostgreSQL (email, pseudo ou numéro de niveau déjà pris)
  if (err.code === '23505') {
    const messages = {
      users_username_key: 'Ce pseudo est déjà pris',
      users_email_key: 'Cet email est déjà utilisé',
      levels_number_key: 'Ce numéro de niveau existe déjà',
    };
    return res.status(409).json({ error: messages[err.constraint] ?? 'Cette valeur est déjà utilisée' });
  }
  // Une erreur inattendue (bug) ne doit pas révéler de détails techniques au client.
  const expected = err instanceof HttpError;
  if (!expected) {
    console.error(err);
  }
  const status = expected ? err.status : 500;
  res.status(status).json({
    error: expected ? err.message : 'Erreur interne du serveur',
    ...(err.details ? { details: err.details } : {}),
  });
}
