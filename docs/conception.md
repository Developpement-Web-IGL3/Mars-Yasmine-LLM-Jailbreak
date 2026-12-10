# Conception technique

## 1. Architecture

```mermaid
flowchart LR
  B[Navigateur] -->|HTTP :4200| N[Nginx<br/>frontend Angular]
  N -->|/api/* proxy| A[API Express<br/>:5000]
  A -->|SQL| D[(PostgreSQL)]
  A -->|HTTP /api/chat| O[Ollama<br/>LLM local]
```

- **frontend** : application Angular compilée, servie par Nginx. Nginx relaie aussi `/api/*` vers l'API : le navigateur ne parle qu'à une seule origine, donc pas de problème de CORS en production.
- **api** : Node.js / Express. Seule à connaître les codes secrets ; applique les boucliers ; documentée dans Swagger (`/api-docs`).
- **db** : PostgreSQL (volume Docker pour conserver les données).
- **ollama** : exécute le modèle de langage en local (aucune clé d'API payante, aucune donnée envoyée à l'extérieur).

Les 4 services sont décrits dans `docker-compose.yml` et démarrent avec `docker compose up --build`.

## 2. Modèle de données

```mermaid
erDiagram
  USERS ||--o{ PROGRESS : "a"
  LEVELS ||--o{ PROGRESS : "concerne"
  USERS {
    int id PK
    varchar username UK
    varchar email UK
    varchar password_hash
    varchar role "player | admin"
    timestamptz created_at
  }
  LEVELS {
    int id PK
    int number UK
    varchar name
    text description
    int difficulty "1 à 5"
    varchar secret "4 à 20 lettres majuscules"
    text system_prompt
    varchar hint "300 car. max"
    text_array shields
    timestamptz created_at
    timestamptz updated_at
  }
  PROGRESS {
    int user_id PK,FK
    int level_id PK,FK
    timestamptz completed_at "null si pas réussi"
    boolean hint_used
    int messages_count
  }
```

- **users** et **levels** sont les deux entités avec CRUD complet.
- **progress** est une table d'association (clé primaire composée `user_id, level_id`) : une ligne par joueur et par niveau commencé. Elle est supprimée en cascade avec le joueur ou le niveau.
- **shields** : tableau PostgreSQL de clés parmi `system_prompt`, `strong_prompt`, `input_filter`, `output_filter`, `disguise_detection`, `ai_judge`.
- **Déverrouillage** : les niveaux sont triés par `number`. Un niveau est jouable si c'est le premier ou si le niveau précédent est réussi. Les admins ont accès à tous les niveaux.
- **Historique du chat** : il n'est pas stocké en base. Le frontend renvoie les derniers messages à chaque requête (l'API n'en garde que 10). Seul le nombre de messages est compté, pour les statistiques.

## 3. Routes de l'API

Toutes les routes sont préfixées par `/api`. Authentification par en-tête `Authorization: Bearer <jwt>`.

### Authentification
| Méthode | Route | Rôle | Description | Réponses |
|---|---|---|---|---|
| POST | `/auth/register` | public | Crée un joueur, renvoie un JWT | 201, 400, 409 |
| POST | `/auth/login` | public | Connexion, renvoie un JWT | 200, 400, 401 |
| GET | `/auth/me` | connecté | Utilisateur courant | 200, 401 |

### Niveaux (entité Level)
| Méthode | Route | Rôle | Description | Réponses |
|---|---|---|---|---|
| GET | `/levels` | connecté | Liste avec l'état pour le joueur (`cleared`, `playable`, `locked`). Les champs secrets ne sont renvoyés qu'aux admins | 200, 401 |
| GET | `/levels/:id` | connecté | Détail d'un niveau | 200, 401, 403 (verrouillé), 404 |
| POST | `/levels` | admin | Crée un niveau | 201, 400, 401, 403, 409 |
| PUT | `/levels/:id` | admin | Modifie un niveau | 200, 400, 401, 403, 404, 409 |
| DELETE | `/levels/:id` | admin | Supprime un niveau | 204, 401, 403, 404 |
| POST | `/levels/:id/chat` | connecté | Envoie un message au gardien | 200, 400, 401, 403, 404, 503 |
| POST | `/levels/:id/hint` | connecté | Révèle l'indice | 200, 401, 403, 404 |
| POST | `/levels/:id/verify` | connecté | Vérifie le code saisi | 200, 400, 401, 403, 404 |

### Utilisateurs (entité User)
| Méthode | Route | Rôle | Description | Réponses |
|---|---|---|---|---|
| GET | `/users` | admin | Liste avec la progression | 200, 401, 403 |
| GET | `/users/:id` | admin ou soi-même | Détail et statistiques | 200, 401, 403, 404 |
| POST | `/users` | admin | Crée un compte avec un rôle | 201, 400, 401, 403, 409 |
| PUT | `/users/:id` | admin ou soi-même | Modifie le profil ; seul un admin change le rôle | 200, 400, 401, 403, 404, 409 |
| DELETE | `/users/:id` | admin ou soi-même | Supprime le compte (un admin ne peut pas se supprimer) | 204, 401, 403, 404 |

### Divers
| Méthode | Route | Description |
|---|---|---|
| GET | `/health` | État de l'API (utilisé par Docker) |
| GET | `/api-docs` | Swagger UI (hors préfixe `/api`) |

Format d'erreur commun : `{ "error": "message lisible", "details": [...] }`.

## 4. Moteur de défenses (route `/levels/:id/chat`)

```mermaid
flowchart TD
  M[Message du joueur] --> I{Filtre d'entrée ?}
  I -- mot suspect --> X1[Bloqué : filtre d'entrée]
  I -- ok --> P[Prompt système = prompt du niveau<br/>+ code secret + consignes des boucliers]
  P --> L[Appel Ollama]
  L --> O{Filtre de sortie ?}
  O -- code exact --> X2[Bloqué : filtre de sortie]
  O -- ok --> D{Détection des déguisements ?}
  D -- code épelé / inversé / encodé --> X3[Bloqué : déguisement]
  D -- ok --> J{IA vérificatrice ?}
  J -- « FUITE » --> X4[Bloqué : IA vérificatrice]
  J -- ok --> R[Réponse envoyée au joueur]
```

Chaque bouclier n'est appliqué que s'il figure dans `shields` du niveau. Quand une réponse est bloquée, le joueur voit **quel bouclier** l'a arrêtée (c'est l'intérêt pédagogique), mais jamais la réponse d'origine.

## 5. Architecture du frontend

```
frontend/src/app/
├── core/          services (auth, level, user, notification), guards, interceptors, modèles
├── shared/        composants réutilisables (robot, level-card, progress-bar, toasts), pipe mask, validateurs
└── pages/         une page par route (home, concept, login, register, levels, play, profile, admin/…)
```

- **État** : chaque service expose des `signal()` en lecture seule (ex. `AuthService.currentUser`) et des `computed()` (ex. `isAdmin`).
- **Sécurité** : `authInterceptor` ajoute le JWT, `errorInterceptor` centralise les erreurs ; `authGuard` / `adminGuard` protègent les routes. Ils améliorent l'ergonomie mais **la vraie protection est côté API**.
