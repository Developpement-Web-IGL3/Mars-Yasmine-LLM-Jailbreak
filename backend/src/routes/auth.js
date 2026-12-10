import { Router } from 'express';
import { authenticate, signToken } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';
import { createUser, findByEmailWithHash, checkPassword } from '../services/users.js';
import { USERNAME_RE, EMAIL_RE, passwordProblems, assertValid } from '../validation.js';

export const authRouter = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Authentification]
 *     summary: Inscription d'un joueur
 *     description: Crée un compte avec le rôle « player » et renvoie un jeton JWT.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RegisterInput' }
 *     responses:
 *       201:
 *         description: Compte créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthResponse' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
authRouter.post('/register', async (req, res) => {
  const { username, email, password } = req.body ?? {};
  const errors = [];
  if (!USERNAME_RE.test(username ?? '')) errors.push('Pseudo : 3 à 20 caractères (lettres, chiffres ou _)');
  if (!EMAIL_RE.test(email ?? '')) errors.push('Email invalide');
  errors.push(...passwordProblems(password).map((p) => `Mot de passe : ${p}`));
  assertValid(errors);

  const user = await createUser({ username, email, password, role: 'player' });
  res.status(201).json({ token: signToken(user), user });
});

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Authentification]
 *     summary: Connexion
 *     description: Vérifie l'email et le mot de passe, puis renvoie un jeton JWT.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LoginInput' }
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthResponse' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401:
 *         description: Email ou mot de passe incorrect
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  assertValid(!email || !password ? ['Email et mot de passe requis'] : []);

  const found = await findByEmailWithHash(email);
  // Même message que l'email existe ou non : on ne révèle pas quels comptes existent.
  if (!found || !(await checkPassword(password, found.password_hash))) {
    throw new HttpError(401, 'Email ou mot de passe incorrect');
  }
  const { password_hash, ...user } = found; // eslint-disable-line no-unused-vars
  res.json({ token: signToken(user), user });
});

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Authentification]
 *     summary: Utilisateur connecté
 *     description: Renvoie l'utilisateur correspondant au jeton envoyé.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Utilisateur courant
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
authRouter.get('/me', authenticate, (req, res) => {
  res.json(req.user);
});
