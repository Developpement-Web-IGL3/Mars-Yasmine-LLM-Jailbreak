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
