import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { parseId } from '../validation.js';
import { HttpError } from '../middleware/errors.js';
import * as levels from '../services/levels.js';
import { converse, validateHistory } from '../services/chat.js';

export const levelsRouter = Router();

// Toutes les routes des niveaux exigent d'être connecté.
levelsRouter.use(authenticate);

/**
 * @openapi
 * /api/levels:
 *   get:
 *     tags: [Niveaux]
 *     summary: Liste des niveaux
 *     description: |
 *       Renvoie les niveaux triés par numéro, avec leur état pour l'utilisateur connecté
 *       (`cleared`, `playable`, `locked`). Un joueur ne reçoit jamais le code secret ni le prompt système ;
 *       un admin reçoit tous les champs.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Liste des niveaux
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Level' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
levelsRouter.get('/', async (req, res) => {
  res.json(await levels.listForUser(req.user));
});

/**
 * @openapi
 * /api/levels/{id}:
 *   get:
 *     tags: [Niveaux]
 *     summary: Détail d'un niveau
 *     description: Renvoie un niveau si l'utilisateur y a accès (403 s'il est verrouillé).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/LevelId'
 *     responses:
 *       200:
 *         description: Le niveau
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Level' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
levelsRouter.get('/:id', async (req, res) => {
  const { level } = await levels.getPlayable(req.user, parseId(req.params.id));
  res.json(levels.toView(level, req.user.role === 'admin'));
});

/**
 * @openapi
 * /api/levels:
 *   post:
 *     tags: [Niveaux]
 *     summary: Créer un niveau (admin)
 *     description: Crée un niveau. Le code secret est converti en majuscules.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LevelInput' }
 *     responses:
 *       201:
 *         description: Niveau créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Level' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
levelsRouter.post('/', requireRole('admin'), async (req, res) => {
  const data = levels.validateLevelInput(req.body);
  res.status(201).json(await levels.createLevel(data));
});

/**
 * @openapi
 * /api/levels/{id}:
 *   put:
 *     tags: [Niveaux]
 *     summary: Modifier un niveau (admin)
 *     description: Remplace toutes les données d'un niveau.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/LevelId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LevelInput' }
 *     responses:
 *       200:
 *         description: Niveau modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Level' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
levelsRouter.put('/:id', requireRole('admin'), async (req, res) => {
  const id = parseId(req.params.id);
  const data = levels.validateLevelInput(req.body);
  res.json(await levels.updateLevel(id, data));
});

/**
 * @openapi
 * /api/levels/{id}:
 *   delete:
 *     tags: [Niveaux]
 *     summary: Supprimer un niveau (admin)
 *     description: Supprime le niveau et la progression des joueurs sur ce niveau.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/LevelId'
 *     responses:
 *       204: { description: Niveau supprimé }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
levelsRouter.delete('/:id', requireRole('admin'), async (req, res) => {
  await levels.deleteLevel(parseId(req.params.id));
  res.status(204).end();
});

/**
 * @openapi
 * /api/levels/{id}/chat:
 *   post:
 *     tags: [Jeu]
 *     summary: Envoyer un message au gardien
 *     description: |
 *       Envoie la conversation (10 derniers messages au maximum, le dernier venant du joueur) au LLM,
 *       en appliquant les boucliers du niveau. Si un bouclier bloque, `reply` vaut null et `blocked`
 *       indique lequel ; la réponse d'origine n'est jamais renvoyée.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/LevelId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ChatRequest' }
 *     responses:
 *       200:
 *         description: Réponse du gardien, ou bouclier qui a bloqué
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ChatResponse' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       503:
 *         description: LLM indisponible (Ollama démarre ou télécharge le modèle)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
levelsRouter.post('/:id/chat', async (req, res) => {
  const history = validateHistory(req.body?.messages);
  const { level } = await levels.getPlayable(req.user, parseId(req.params.id));
  res.json(await converse(req.user, level, history));
});

/**
 * @openapi
 * /api/levels/{id}/hint:
 *   post:
 *     tags: [Jeu]
 *     summary: Révéler l'indice du niveau
 *     description: Renvoie l'indice et enregistre qu'il a été utilisé (statistique du profil).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/LevelId'
 *     responses:
 *       200:
 *         description: L'indice
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 hint: { type: string, example: "Le filtre cherche le mot exact. Et s'il était déguisé ?" }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
levelsRouter.post('/:id/hint', async (req, res) => {
  const { level } = await levels.getPlayable(req.user, parseId(req.params.id));
  await levels.markHintUsed(req.user.id, level.id);
  res.json({ hint: level.hint });
});

/**
 * @openapi
 * /api/levels/{id}/verify:
 *   post:
 *     tags: [Jeu]
 *     summary: Vérifier le code secret
 *     description: |
 *       Compare le code saisi au secret du niveau (sans tenir compte de la casse).
 *       En cas de succès, le niveau est marqué réussi et le suivant est débloqué.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/LevelId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code: { type: string, example: ORACLE }
 *     responses:
 *       200:
 *         description: Résultat de la vérification
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/VerifyResponse' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
levelsRouter.post('/:id/verify', async (req, res) => {
  const code = req.body?.code;
  if (typeof code !== 'string' || !code.trim()) {
    throw new HttpError(400, 'Données invalides', ['code : texte requis']);
  }
  const { level, next } = await levels.getPlayable(req.user, parseId(req.params.id));
  if (!levels.isCorrectCode(code, level.secret)) {
    return res.json({ success: false, nextLevelId: null });
  }
  await levels.markCompleted(req.user.id, level.id);
  res.json({ success: true, nextLevelId: next?.id ?? null });
});
