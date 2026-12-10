import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Robot } from '../robot/robot';

/** Écran « GAME OVER » (maquette page 10) : niveau verrouillé, inexistant, ou page inconnue. */
@Component({
  selector: 'app-game-over',
  imports: [RouterLink, Robot],
  template: `
    <section class="container page over">
      <app-robot [size]="96" mood="off" />
      <h1 class="title">Game over</h1>
      <p class="message">{{ message }}</p>
      <div class="row actions">
        <a routerLink="/levels" class="btn">◂ Retour aux niveaux</a>
        <a routerLink="/" class="btn btn-secondary">Accueil</a>
      </div>
    </section>
  `,
  styles: `
    .over { display: flex; flex-direction: column; align-items: center; text-align: center; padding-block: 120px; }
    .title { font-size: clamp(32px, 6vw, 56px); color: var(--red); text-shadow: 5px 5px 0 var(--black); margin-top: 32px; }
    .message { max-width: 32ch; color: var(--text-2); }
    .actions { justify-content: center; margin-top: 32px; }
  `,
})
export class GameOver {
  @Input() message = "Ce niveau n'existe pas ou n'est pas encore débloqué. Termine le niveau précédent pour y accéder.";
}
