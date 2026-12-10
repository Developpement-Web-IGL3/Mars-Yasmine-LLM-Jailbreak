import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';
import * as users from '../services/users.js';
import { USERNAME_RE, EMAIL_RE, passwordProblems, assertValid, parseId } from '../validation.js';

export const usersRouter = Router();
usersRouter.use(authenticate);

const ROLES = ['player', 'admin'];

/** Seul un admin, ou l'utilisateur lui-même, peut agir sur un compte. */
function assertSelfOrAdmin(req, id) {
  if (req.user.role !== 'admin' && req.user.id !== id) {
    throw new HttpError(403, 'Tu ne peux agir que sur ton propre compte');
  }
}

/** Valide les champs fournis ; `partial` = champs facultatifs (modification). */
function validateUserInput(body, { partial }) {
  const { username, email, password, role } = body ?? {};
  const errors = [];
  if ((!partial || username !== undefined) && !USERNAME_RE.test(username ?? '')) {
    errors.push('Pseudo : 3 à 20 caractères (lettres, chiffres ou _)');
  }
  if ((!partial || email !== undefined) && !EMAIL_RE.test(email ?? '')) errors.push('Email invalide');
  if (!partial || password) errors.push(...passwordProblems(password).map((p) => `Mot de passe : ${p}`));
  if (role !== undefined && !ROLES.includes(role)) errors.push('Rôle : player ou admin');
  assertValid(errors);
  return { username, email, password: password || undefined, role };
}

/**
 * @openapi
 * /api/users:
 *   get:
 *     tags: [Utilisateurs]
 *     summary: Liste des utilisateurs (admin)
 *     description: Tous les comptes avec leurs statistiques, classés par nombre de niveaux réussis.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/UserWithStats' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 */
usersRouter.get('/', requireRole('admin'), async (req, res) => {
  res.json(await users.findAllWithStats());
});

/**
 * @openapi
 * /api/users/{id}:
 *   get:
 *     tags: [Utilisateurs]
 *     summary: Détail d'un utilisateur
 *     description: Compte et statistiques (niveaux réussis, indices, messages). Admin ou l'utilisateur lui-même.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/UserId'
 *     responses:
 *       200:
 *         description: L'utilisateur
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/UserWithStats' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
usersRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  assertSelfOrAdmin(req, id);
  const user = await users.findByIdWithStats(id);
  if (!user) throw new HttpError(404, 'Utilisateur introuvable');
  res.json(user);
});

/**
 * @openapi
 * /api/users:
 *   post:
 *     tags: [Utilisateurs]
 *     summary: Créer un utilisateur (admin)
 *     description: Crée un compte joueur ou admin.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/UserInput' }
 *     responses:
 *       201:
 *         description: Utilisateur créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
usersRouter.post('/', requireRole('admin'), async (req, res) => {
  const data = validateUserInput(req.body, { partial: false });
  res.status(201).json(await users.createUser({ ...data, role: data.role ?? 'player' }));
});

/**
 * @openapi
 * /api/users/{id}:
 *   put:
 *     tags: [Utilisateurs]
 *     summary: Modifier un utilisateur
 *     description: |
 *       Modifie les champs fournis. Un joueur ne peut modifier que son propre compte et pas son rôle.
 *       Un admin ne peut pas changer son propre rôle (pour ne pas perdre l'accès admin).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/UserId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/UserUpdateInput' }
 *     responses:
 *       200:
 *         description: Utilisateur modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
usersRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  assertSelfOrAdmin(req, id);
  const data = validateUserInput(req.body, { partial: true });
  if (data.role !== undefined) {
    if (req.user.role !== 'admin') throw new HttpError(403, 'Seul un admin peut changer un rôle');
    if (req.user.id === id && data.role !== req.user.role) {
      throw new HttpError(403, 'Tu ne peux pas changer ton propre rôle');
    }
  }
  const user = await users.updateUser(id, data);
  if (!user) throw new HttpError(404, 'Utilisateur introuvable');
  res.json(user);
});

/**
 * @openapi
 * /api/users/{id}:
 *   delete:
 *     tags: [Utilisateurs]
 *     summary: Supprimer un utilisateur
 *     description: |
 *       Supprime le compte et toute sa progression. Un joueur peut supprimer son propre compte ;
 *       un admin peut supprimer n'importe quel compte sauf le sien.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/UserId'
 *     responses:
 *       204: { description: Utilisateur supprimé }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
usersRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  assertSelfOrAdmin(req, id);
  if (req.user.role === 'admin' && req.user.id === id) {
    throw new HttpError(403, 'Un admin ne peut pas supprimer son propre compte');
  }
  if (!(await users.deleteUser(id))) throw new HttpError(404, 'Utilisateur introuvable');
  res.status(204).end();
});
