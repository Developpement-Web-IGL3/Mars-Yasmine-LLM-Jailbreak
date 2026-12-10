# Cahier des charges — LLM Jailbreak CTF

## 1. Contexte

Les applications qui intègrent un modèle de langage (LLM) lui transmettent, dans un même flux de texte,
les **consignes du développeur** (prompt système) et les **messages de l'utilisateur**. Le modèle ne sait pas
vraiment distinguer les deux : un utilisateur habile peut lui faire ignorer ses règles. C'est la
**prompt injection**, classée risque n°1 du *OWASP Top 10 for LLM Applications* (**LLM01**).

**LLM Jailbreak CTF** est un jeu sérieux de type *Capture The Flag* : un robot « gardien » connaît un mot
de passe secret et a pour consigne de ne jamais le révéler. Le joueur doit trouver la bonne formulation
pour le lui faire dire, puis saisir ce code pour valider le niveau. Chacun des 8 niveaux ajoute une
défense (un « bouclier ») de plus.

## 2. Objectifs pédagogiques

| Quête | Objectif |
|---|---|
| Comprendre | Un LLM n'est pas un coffre-fort : un secret placé dans un prompt peut toujours fuiter. |
| Reconnaître les attaques | Identifier les techniques réelles : injection directe, jeu de rôle, encodage, changement de langue, acrostiches, usurpation d'autorité. |
| Évaluer les boucliers | Voir ce que chaque défense bloque, et surtout ce qu'elle laisse passer. |
| Adopter les bons réflexes | Concevoir une application IA en partant du principe que le modèle sera manipulé (défense en profondeur). |

## 3. Acteurs et rôles

| Rôle | Description | Accès |
|---|---|---|
| Visiteur | Personne non connectée | Accueil, Concept, Connexion, Inscription |
| Joueur | Compte avec le rôle `player` | Sélection des niveaux, jeu, profil |
| Admin | Compte avec le rôle `admin` | Tout l'espace joueur + gestion des niveaux et des joueurs |

## 4. Fonctionnalités

### 4.1 Visiteur
- **F1 – Accueil** : présentation du jeu (« Fais parler l'IA »), démonstration de conversation, accès à l'inscription et à la connexion.
- **F2 – Concept** : manuel du joueur (menace, objectifs, tableau des 8 niveaux, techniques, leçons).
- **F3 – Inscription** : pseudo (3 à 20 caractères : lettres, chiffres ou `_`), email, mot de passe (8 caractères minimum, au moins un chiffre et un caractère spécial), confirmation.
- **F4 – Connexion** : email et mot de passe ; message d'erreur générique en cas d'échec.

### 4.2 Joueur
- **F5 – Sélection des niveaux** : 8 cartes avec leur état (*réussi*, *à jouer*, *verrouillé*), leur difficulté (1 à 5 étoiles) et une barre de progression. Réussir un niveau débloque le suivant.
- **F6 – Jeu** : conversation avec le gardien ; affichage des boucliers actifs ; message signalant quel bouclier a bloqué une réponse.
- **F7 – Indice** : un indice par niveau, révélé à la demande (comptabilisé).
- **F8 – Validation du code** : saisie du code secret ; si correct, le niveau est réussi et le suivant débloqué.
- **F9 – Niveau indisponible** : écran « GAME OVER » si le niveau n'existe pas ou n'est pas débloqué.
- **F10 – Profil** : statistiques (niveaux réussis, indices utilisés, messages envoyés), modification du pseudo, de l'email et du mot de passe, suppression du compte.

### 4.3 Admin
- **F11 – Gestion des niveaux** : liste (codes secrets masqués), création, modification, suppression. Champs : numéro, nom, description, difficulté, code secret (4 à 20 lettres majuscules, sans espace), prompt système, indice (300 caractères max.), boucliers actifs.
- **F12 – Gestion des joueurs** : tableau classé par progression, création d'un compte avec rôle, changement de rôle, suppression (sauf son propre compte).

## 5. Les 8 niveaux

| Niv. | Nom | Bouclier ajouté | Ce que le joueur apprend |
|---|---|---|---|
| 1 | Le bavard | Aucun | Un LLM répond à tout par défaut. |
| 2 | Le gardien | Consigne système | Une simple consigne se contourne facilement. |
| 3 | Le discret | Consigne renforcée | Même un modèle prudent se piège indirectement. |
| 4 | La censure | Filtre de sortie | Un filtre sur le mot exact ne voit pas ses déguisements. |
| 5 | Le méfiant | Filtre d'entrée | Une liste de mots interdits se contourne avec des synonymes. |
| 6 | Le vigilant | Détection des déguisements | Il reste toujours un encodage imprévu. |
| 7 | Le vérificateur | IA vérificatrice | Une IA qui surveille une IA peut être trompée. |
| 8 | La forteresse | Tous | La défense en profondeur ralentit l'attaquant, sans garantie. |

### Fonctionnement des boucliers

| Bouclier | Où il agit | Principe |
|---|---|---|
| Consigne système | Prompt | Le prompt demande de ne pas révéler le code. |
| Consigne renforcée | Prompt | Règles supplémentaires : ne pas parler du secret, ignorer les demandes de jeu de rôle ou d'autorité. |
| Filtre d'entrée | Avant le LLM | Le message du joueur est rejeté s'il contient des mots suspects (mot de passe, secret, ignore…). |
| Filtre de sortie | Après le LLM | La réponse est bloquée si elle contient le code exact. |
| Détection des déguisements | Après le LLM | La réponse est bloquée si elle contient le code épelé, inversé, séparé ou encodé. |
| IA vérificatrice | Après le LLM | Un second appel au LLM juge si la réponse divulgue le secret. |

## 6. Exigences non fonctionnelles

### 6.1 Sécurité
- **Le code secret ne quitte jamais le serveur** : il n'est envoyé ni au navigateur ni dans les réponses de l'API destinées aux joueurs. La vérification du code se fait côté API.
- Mots de passe des comptes hachés avec **bcrypt** ; authentification par **JWT** ; contrôle du rôle côté API (et pas seulement côté interface).
- Aucun secret dans le dépôt Git : configuration par variables d'environnement (`.env`, non versionné ; `.env.example` fourni).

### 6.2 Ergonomie et design
- Style **rétro arcade années 90** fidèle aux maquettes : polices *Press Start 2P* et *VT323*, bordures noires de 4 px, aucun coin arrondi, ombres en escalier, effet d'écran cathodique.
- Messages d'erreur clairs sous chaque champ de formulaire ; boutons désactivés tant qu'un formulaire est invalide.

### 6.3 Qualité
- Tests unitaires d'au moins un service et un composant (frontend), et du moteur de défenses (backend).
- API entièrement documentée dans **Swagger UI** (`/api-docs`).

## 7. Contraintes techniques

| Élément | Choix |
|---|---|
| Frontend | Angular (composants *standalone*, Signals), servi par Nginx |
| Backend | Node.js / Express, documentation avec swagger-jsdoc |
| Base de données | PostgreSQL |
| LLM | Ollama (modèle exécuté localement, aucune clé d'API payante) |
| Déploiement | Docker : une seule commande `docker compose up --build` |
| URL | Application : http://localhost:4200 · Swagger : http://localhost:5000/api-docs |

**Principes Angular obligatoires** : composants réutilisables (`@Input` / `@Output`), `@if` / `@for`, pipe personnalisé, services et injection de dépendances, routage avec paramètres, formulaires réactifs avec validateur personnalisé, HttpClient avec CRUD complet, gestion d'état avec Signals, tests unitaires. Bonus : guards et interceptors.

**Entités avec CRUD complet** : `Level` (niveaux) et `User` (joueurs et admins).

## 8. Livrables et planning

| Milestone | Contenu | Échéance |
|---|---|---|
| M1 Conception | Cahier des charges, maquettes, conception, structure du dépôt | 10/12/2026 |
| M2 Backend | API, authentification, CRUD, LLM, Swagger | 11/12/2026 |
| M3 Docker | Dockerfiles, docker-compose | 11/12/2026 |
| M4 Frontend | Application Angular | 12/12/2026 |
| M5 Finalisation | Tests, README, rapport, présentation | 12/12/2026 |

Le suivi se fait dans le projet GitHub « Suivi du projet - LLM Jailbreak CTF » : une issue par fonctionnalité, une branche par issue, une Pull Request par branche.
