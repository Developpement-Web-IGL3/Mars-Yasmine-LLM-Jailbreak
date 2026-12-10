# LLM Jailbreak CTF

Jeu web éducatif sur la sécurité des modèles de langage (**OWASP LLM01 · prompt injection**) :
un robot « gardien » connaît un mot de passe secret et a pour consigne de ne jamais le révéler.
Le joueur doit trouver la bonne formulation pour le lui faire dire, sur **8 niveaux** aux défenses
de plus en plus fortes (consignes, filtres d'entrée et de sortie, détection des déguisements, IA vérificatrice).

![Accueil](docs/images/accueil.png)

## Prérequis

- **Docker Desktop** (ou Docker Engine + Docker Compose v2), démarré
- Environ **5 Go** d'espace disque (images + modèle de langage de 1,9 Go)
- Aucune autre installation : Node.js, PostgreSQL et le LLM tournent dans les conteneurs

## Lancement

```bash
git clone https://github.com/Developpement-Web-IGL3/Mars-Yasmine-LLM-Jailbreak.git
cd Mars-Yasmine-LLM-Jailbreak
docker compose up --build
```

C'est tout : le fichier `.env` est **facultatif** (des valeurs par défaut sont prévues).
Pour personnaliser la configuration : `cp .env.example .env`, puis modifier les valeurs.

> **Premier lancement** : le service `ollama-pull` télécharge le modèle `qwen2.5:3b` (≈ 1,9 Go).
> Tant qu'il n'a pas fini, le gardien répond « hors ligne ». Suivre la progression :
> `docker compose logs -f ollama-pull`. Le premier message prend ensuite ~25 s (chargement du modèle en mémoire),
> les suivants quelques secondes.

Arrêt : `docker compose down` (ajouter `-v` pour effacer aussi la base et le modèle).

## URL d'accès

| Service | URL |
|---|---|
| Application Angular | http://localhost:4200 |
| Swagger UI (documentation de l'API) | http://localhost:5000/api-docs |
| Spécification OpenAPI (JSON) | http://localhost:5000/api-docs.json |

### Comptes

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | `admin@ctf.local` | `Admin123!` (modifiable via `ADMIN_EMAIL` / `ADMIN_PASSWORD`) |
| Joueur | à créer via **Inscription** | |

## Capture de Swagger UI

![Swagger UI](docs/images/swagger.png)

Les 17 opérations sont documentées (description, paramètres, corps de requête, codes de réponse).
Pour tester une route protégée : `POST /api/auth/login`, copier le `token`, puis **Authorize**.

## Architecture

```mermaid
flowchart LR
  B[Navigateur] -->|:4200| N[Nginx + Angular]
  N -->|/api/*| A[API Express :5000]
  A --> D[(PostgreSQL)]
  A --> O[Ollama · qwen2.5:3b]
```

| Service | Technologie | Rôle |
|---|---|---|
| `frontend` | Angular 22 (standalone, Signals) servi par Nginx | Interface rétro ; Nginx relaie `/api` vers l'API |
| `api` | Node.js 24 / Express 5, swagger-jsdoc | Authentification JWT, CRUD, moteur de défenses |
| `db` | PostgreSQL 17 | Utilisateurs, niveaux, progression |
| `ollama` | Ollama | Modèle de langage exécuté localement |

**Entités avec CRUD complet** : `Level` (`/api/levels`) et `User` (`/api/users`).

## Structure du dépôt

| Dossier / fichier | Contenu |
|---|---|
| `frontend/` | Application Angular (`src/app/core` services, guards, intercepteurs · `shared` composants, pipes, validateurs · `pages`) |
| `backend/` | API REST (`src/routes`, `src/services`, `src/db`, `test/`) |
| `docs/` | [Cahier des charges](docs/cahier-des-charges.md), [maquettes](docs/maquettes.md), [conception](docs/conception.md), [principes Angular](docs/principes-angular.md) |
| `rapport/` | Rapport PDF |
| `presentation/` | Rapport et support de soutenance (PDF) |
| `docker-compose.yml` | Les 4 services + téléchargement du modèle |
| `.env.example` | Modèle de configuration, sans secret |

## Tests

```bash
cd backend && npm install && npm test          # 15 tests : moteur de défenses, règles des niveaux
cd frontend && npm install && npm run test:ci  # 35 tests : services, composant, pipes, validateurs, guards
```

## Développement sans Docker (facultatif)

1. Lancer PostgreSQL et Ollama (ou `docker compose up db ollama`).
2. API : `cd backend && npm install && npm run dev` (lit `../.env` ; prévoir `DATABASE_URL`, `OLLAMA_URL`).
3. Frontend : `cd frontend && npm install && npm start` → http://localhost:4200 (proxy `/api` vers `:5000`).

## Sécurité

- Le code secret de chaque niveau **ne quitte jamais le serveur** : la vérification se fait côté API.
- Mots de passe hachés avec bcrypt, authentification JWT, rôles vérifiés **côté API** (les guards Angular ne servent qu'à l'ergonomie).
- Requêtes SQL paramétrées ; en-têtes de sécurité avec helmet.
- Aucun secret dans le dépôt : `.env` est ignoré par Git ; sans `JWT_SECRET`, l'API génère une clé aléatoire au démarrage.

## Sources externes

- OWASP — *Top 10 for LLM Applications*, LLM01 Prompt Injection : https://genai.owasp.org/llmrisk/llm01-prompt-injection/
- Lakera — *Gandalf*, jeu de référence qui a inspiré le principe des niveaux : https://gandalf.lakera.ai/
- Documentation Angular : https://angular.dev
- Documentation Express : https://expressjs.com
- swagger-jsdoc : https://github.com/Surnet/swagger-jsdoc · swagger-ui-express : https://github.com/scottie1984/swagger-ui-express
- API Ollama : https://github.com/ollama/ollama/blob/main/docs/api.md
- Modèle Qwen2.5 (Alibaba, licence Apache 2.0) : https://ollama.com/library/qwen2.5
- PostgreSQL : https://www.postgresql.org/docs/ · Docker Compose : https://docs.docker.com/compose/
- Polices Google Fonts (licence SIL Open Font) : *Press Start 2P* (CodeMan38), *VT323* (Peter Hull)
