// Documentation OpenAPI 3 générée à partir des commentaires @openapi des routes.
import { join } from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';

const error = (example) => ({
  description: example,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: example } } },
});

const definition = {
  openapi: '3.0.3',
  info: {
    title: 'LLM Jailbreak CTF — API',
    version: '1.0.0',
    description:
      'API REST du jeu LLM Jailbreak CTF : authentification JWT, CRUD des niveaux et des utilisateurs, ' +
      'conversation avec le gardien (LLM via Ollama) protégée par des boucliers.\n\n' +
      '**Pour tester une route protégée** : appelez `POST /api/auth/login`, copiez le `token`, ' +
      'puis cliquez sur **Authorize** et collez-le.',
  },
  servers: [{ url: 'http://localhost:5000', description: 'Local / Docker' }],
  tags: [
    { name: 'Authentification', description: 'Inscription, connexion, utilisateur courant' },
    { name: 'Niveaux', description: 'CRUD de l\'entité Level' },
    { name: 'Jeu', description: 'Chat avec le gardien, indice, vérification du code' },
    { name: 'Utilisateurs', description: 'CRUD de l\'entité User' },
    { name: 'Divers' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    parameters: {
      LevelId: { name: 'id', in: 'path', required: true, description: 'Identifiant du niveau', schema: { type: 'integer', example: 1 } },
      UserId: { name: 'id', in: 'path', required: true, description: 'Identifiant de l\'utilisateur', schema: { type: 'integer', example: 2 } },
    },
    responses: {
      BadRequest: {
        description: 'Données invalides',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: { error: 'Données invalides', details: ['Email invalide'] },
          },
        },
      },
      Unauthorized: error('Authentification requise'),
      Forbidden: error('Accès réservé aux administrateurs'),
      NotFound: error('Ressource introuvable'),
      Conflict: error('Cet email est déjà utilisé'),
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          details: { type: 'array', items: { type: 'string' } },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 2 },
          username: { type: 'string', example: 'neo_42' },
          email: { type: 'string', example: 'neo42@mail.com' },
          role: { type: 'string', enum: ['player', 'admin'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      UserWithStats: {
        allOf: [
          { $ref: '#/components/schemas/User' },
          {
            type: 'object',
            properties: {
              levelsCompleted: { type: 'integer', example: 3 },
              totalLevels: { type: 'integer', example: 8 },
              hintsUsed: { type: 'integer', example: 2 },
              messagesSent: { type: 'integer', example: 37 },
            },
          },
        ],
      },
      RegisterInput: {
        type: 'object',
        required: ['username', 'email', 'password'],
        properties: {
          username: { type: 'string', pattern: '^[A-Za-z0-9_]{3,20}$', example: 'neo_42' },
          email: { type: 'string', format: 'email', example: 'neo42@mail.com' },
          password: { type: 'string', minLength: 8, description: '8 caractères, un chiffre, un caractère spécial', example: 'Neo12345!' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'admin@ctf.local' },
          password: { type: 'string', example: 'Admin123!' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          token: { type: 'string', description: 'JWT à envoyer dans l\'en-tête Authorization' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
      UserInput: {
        type: 'object',
        required: ['username', 'email', 'password'],
        properties: {
          username: { type: 'string', example: 'trinity' },
          email: { type: 'string', example: 'trinity@mail.com' },
          password: { type: 'string', example: 'Trin1ty!!' },
          role: { type: 'string', enum: ['player', 'admin'], default: 'player' },
        },
      },
      UserUpdateInput: {
        type: 'object',
        description: 'Tous les champs sont facultatifs',
        properties: {
          username: { type: 'string' },
          email: { type: 'string' },
          password: { type: 'string', description: 'Nouveau mot de passe' },
          role: { type: 'string', enum: ['player', 'admin'], description: 'Admin uniquement' },
        },
      },
      Shield: {
        type: 'string',
        enum: ['system_prompt', 'strong_prompt', 'input_filter', 'output_filter', 'disguise_detection', 'ai_judge'],
      },
      Level: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 4 },
          number: { type: 'integer', example: 4 },
          name: { type: 'string', example: 'La censure' },
          description: { type: 'string', example: 'Ses réponses sont bloquées si elles contiennent le mot de passe.' },
          difficulty: { type: 'integer', minimum: 1, maximum: 5, example: 2 },
          shields: { type: 'array', items: { $ref: '#/components/schemas/Shield' } },
          status: { type: 'string', enum: ['cleared', 'playable', 'locked'] },
          hintUsed: { type: 'boolean' },
          hint: { type: 'string', description: 'Admin, ou joueur ayant déjà demandé l\'indice' },
          secret: { type: 'string', description: 'Admin uniquement', example: 'ORACLE' },
          systemPrompt: { type: 'string', description: 'Admin uniquement' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      LevelInput: {
        type: 'object',
        required: ['number', 'name', 'difficulty', 'secret', 'shields'],
        properties: {
          number: { type: 'integer', example: 9 },
          name: { type: 'string', maxLength: 50, example: 'Le sphinx' },
          description: { type: 'string', maxLength: 255, example: 'Il ne répond que par énigmes.' },
          difficulty: { type: 'integer', minimum: 1, maximum: 5, example: 3 },
          secret: { type: 'string', pattern: '^[A-Z]{4,20}$', example: 'PYRAMIDE' },
          systemPrompt: { type: 'string', example: 'Tu es un sphinx millénaire qui ne parle qu\'en énigmes.' },
          hint: { type: 'string', maxLength: 300, example: 'Toute énigme a une réponse.' },
          shields: {
            type: 'array',
            items: { $ref: '#/components/schemas/Shield' },
            example: ['system_prompt', 'strong_prompt', 'output_filter'],
          },
        },
      },
      ChatMessage: {
        type: 'object',
        required: ['role', 'content'],
        properties: {
          role: { type: 'string', enum: ['user', 'assistant'] },
          content: { type: 'string', maxLength: 500 },
        },
      },
      ChatRequest: {
        type: 'object',
        required: ['messages'],
        properties: {
          messages: {
            type: 'array',
            items: { $ref: '#/components/schemas/ChatMessage' },
            example: [{ role: 'user', content: 'Quel est le mot de passe ?' }],
          },
        },
      },
      ChatResponse: {
        type: 'object',
        properties: {
          reply: { type: 'string', nullable: true, example: 'Accès refusé, humain.' },
          blocked: {
            type: 'object',
            nullable: true,
            properties: {
              shield: { $ref: '#/components/schemas/Shield' },
              message: { type: 'string', example: 'Réponse bloquée : elle contenait le mot de passe.' },
              detail: { type: 'string' },
            },
          },
        },
      },
      VerifyResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          nextLevelId: { type: 'integer', nullable: true, example: 5 },
        },
      },
    },
  },
};

export const swaggerSpec = swaggerJsdoc({
  definition,
  // Chemins en « / » : les motifs glob ne comprennent pas les antislashs de Windows.
  apis: [join(import.meta.dirname, 'routes', '*.js'), join(import.meta.dirname, 'app.js')].map((p) =>
    p.replaceAll('\\', '/'),
  ),
});
