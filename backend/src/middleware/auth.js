import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { HttpError } from './errors.js';
import { findById } from '../services/users.js';

/** Crée un JWT signé contenant l'id et le rôle de l'utilisateur. */
export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

/**
 * Vérifie l'en-tête « Authorization: Bearer <jwt> ».
 * Si le jeton est valide, l'utilisateur (relu en base) est placé dans req.user.
 * Relire en base garantit qu'un compte supprimé ou rétrogradé perd ses droits immédiatement.
 */
export async function authenticate(req, res, next) {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Authentification requise');
  }
  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret);
  } catch {
    throw new HttpError(401, 'Session expirée ou jeton invalide');
  }
  const user = await findById(payload.sub);
  if (!user) {
    throw new HttpError(401, 'Utilisateur introuvable');
  }
  req.user = user;
  next();
}

/** À placer après authenticate : réserve la route à un rôle. */
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      throw new HttpError(403, 'Accès réservé aux administrateurs');
    }
    next();
  };
}
