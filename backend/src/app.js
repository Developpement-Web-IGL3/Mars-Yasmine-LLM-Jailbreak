import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { notFound, errorHandler } from './middleware/errors.js';
import { authRouter } from './routes/auth.js';
import { levelsRouter } from './routes/levels.js';
import { usersRouter } from './routes/users.js';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger.js';

/**
 * Construit l'application Express sans démarrer le serveur :
 * cela permet de la tester sans ouvrir de port.
 */
export function createApp() {
  const app = express();

  app.use(helmet({ contentSecurityPolicy: false })); // en-têtes de sécurité HTTP
  app.use(cors()); // utile en développement (Angular sur :4200, API sur :5000)
  app.use(express.json({ limit: '100kb' })); // lecture du corps JSON

  /**
   * @openapi
   * /api/health:
   *   get:
   *     tags: [Divers]
   *     summary: État de l'API
   *     description: Permet à Docker et au frontend de vérifier que l'API répond.
   *     responses:
   *       200:
   *         description: L'API fonctionne
   *         content:
   *           application/json:
   *             example: { status: ok }
   */
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  // Documentation interactive : http://localhost:5000/api-docs
  app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'Jailbreak CTF API' }));

  app.use('/api/auth', authRouter);
  app.use('/api/levels', levelsRouter);
  app.use('/api/users', usersRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
