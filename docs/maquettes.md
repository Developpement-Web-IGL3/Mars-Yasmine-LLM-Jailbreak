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

### Couleurs

| Rôle | Couleur |
|---|---|
| Fond de page | `#120d2e` |
| En-tête | `#1c1442` |
| Panneaux | `#2a1f5c` |
| Bordures secondaires | `#3d2f80` |
| Titres, bouton principal | jaune `#ffd23f` |
| Ombres de titre, robot, nom du gardien | rose `#ff4fa3` |
| Liens, boutons secondaires, « TOI » | cyan `#3de0ff` |
| Réussite, niveau réussi | vert `#5cff7a` |
| Erreur, bouclier qui bloque | rouge `#ff5a5a` |
| Texte | `#f4f1ff` ; secondaire `#d6d0ff` et `#a59ad6` |

### Typographie
- **Press Start 2P** (Google Fonts) : titres, boutons, badges.
- **VT323** (Google Fonts) : texte courant, 22 px minimum pour rester lisible.

### Formes
- Bordures noires de 4 px, **aucun coin arrondi**.
- Ombres « en escalier » sans flou : `box-shadow: 6px 6px 0 #000`.
- Lignes horizontales façon écran cathodique (dégradé répété en fond).
- Robot gardien dessiné en pixels (SVG), qui sert d'avatar du LLM.

### Composants récurrents
- **Bouton** : principal jaune, secondaire contour cyan, danger contour rouge, désactivé en pointillés.
- **Badge** d'état : `CLEAR` (vert), `PLAY` (jaune), `LOCK` (gris).
- **Panneau** : fond `#2a1f5c`, bordure noire, ombre en escalier.
- **Alerte** : fond rouge sombre, bordure rouge, icône ✖.
