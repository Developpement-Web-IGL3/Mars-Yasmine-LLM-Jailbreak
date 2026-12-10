import { Component } from '@angular/core';
import { GameOver } from '../../shared/game-over/game-over';

/** Page affichée pour toute URL inconnue. */
@Component({
  selector: 'app-not-found',
  imports: [GameOver],
  template: `<app-game-over message="Cette page n'existe pas. Le gardien ne la trouve nulle part." />`,
})
export class NotFound {}
