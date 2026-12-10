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
