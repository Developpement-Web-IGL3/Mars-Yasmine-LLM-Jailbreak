# Maquettes et charte graphique

Les maquettes complètes sont dans [`maquettes/maquettes-retro-pixel.pdf`](maquettes/maquettes-retro-pixel.pdf) (12 pages).
Style retenu : **rétro arcade / pixel art des années 90**, pour renforcer l'aspect « jeu » du projet.

## Écrans

| Page PDF | Écran | Route Angular | Accès |
|---|---|---|---|
| 1 | Accueil « Fais parler l'IA » | `/` | Tous |
| 11–12 | Concept (manuel du joueur) | `/concept` | Tous |
| 5 | Connexion (« Continuer ») | `/login` | Visiteur |
| 6 | Inscription (« Nouvelle partie ») | `/register` | Visiteur |
| 2 | Sélection du niveau | `/levels` | Joueur |
| 3 | Jeu : chat, boucliers, indice, code | `/play/:id` | Joueur |
| 10 | Game over (niveau verrouillé ou inexistant) | `/play/:id` | Joueur |
| 7 | Fiche joueur | `/profile` | Joueur |
| 4 | Mode éditeur (liste des niveaux + édition) | `/admin/levels`, `/admin/levels/:id/edit` | Admin |
| 8 | Nouveau niveau | `/admin/levels/new` | Admin |
| 9 | Tableau des joueurs | `/admin/users` | Admin |

## Charte graphique
