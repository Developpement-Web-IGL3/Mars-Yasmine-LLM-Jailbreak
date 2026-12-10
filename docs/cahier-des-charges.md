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
