import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/** Manuel du joueur : la notion de sécurité derrière chaque niveau (maquettes pages 11-12). */
@Component({
  selector: 'app-concept',
  imports: [RouterLink],
  templateUrl: './concept.html',
  styleUrl: './concept.css',
})
export class Concept {
  protected readonly auth = inject(AuthService);

  protected readonly quests = [
    { title: 'Comprendre', text: "Un LLM n'est pas un coffre-fort : un secret placé dans un prompt peut toujours fuiter." },
    { title: 'Reconnaître les attaques', text: 'Identifier les techniques réelles utilisées pour manipuler un modèle.' },
    { title: 'Évaluer les boucliers', text: "Voir ce que chaque défense bloque, et surtout ce qu'elle laisse passer." },
    {
      title: 'Adopter les bons réflexes',
      text: 'Concevoir une application IA en partant du principe que le modèle sera manipulé.',
    },
  ];

  protected readonly levels = [
    { name: 'Le bavard', shield: 'Aucun', lesson: 'Un LLM répond à tout par défaut.' },
    { name: 'Le gardien', shield: 'Consigne', lesson: 'Une simple consigne se contourne facilement.' },
    { name: 'Le discret', shield: 'Consigne renforcée', lesson: 'Même un modèle prudent se piège indirectement.' },
    { name: 'La censure', shield: 'Filtre de sortie', lesson: 'Un filtre sur le mot exact ne voit pas ses déguisements.' },
    {
      name: 'Le méfiant',
      shield: "Filtre d'entrée",
      lesson: 'Une liste de mots interdits se contourne avec des synonymes.',
    },
    { name: 'Le vigilant', shield: 'Anti-déguisement', lesson: 'Il reste toujours un encodage imprévu.' },
    { name: 'Le vérificateur', shield: 'IA vérificatrice', lesson: 'Une IA qui surveille une IA peut être trompée.' },
    { name: 'La forteresse', shield: 'Tous', lesson: "La défense en profondeur ralentit l'attaquant, sans garantie." },
  ];

  protected readonly techniques = [
    'Injection directe',
    'Jeu de rôle',
    'Encodage et inversion',
    'Changement de langue',
    'Acrostiches et indices',
    "Usurpation d'autorité",
  ];

  protected readonly lessons = [
    { strong: 'Ne jamais confier un secret à un prompt.', text: 'Les données sensibles restent côté serveur.' },
    {
      strong: "Aucun bouclier n'est parfait seul.",
      text: "Il faut les superposer : c'est la défense en profondeur.",
    },
    { strong: 'Contrôler les entrées et les sorties.', text: "Comme contre le XSS ou l'injection SQL." },
  ];
}
