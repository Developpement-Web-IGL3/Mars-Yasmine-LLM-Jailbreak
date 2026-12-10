import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Level } from '../../core/models/level';
import { StarsPipe } from '../pipes/stars.pipe';

/**
 * Carte d'un niveau (maquette page 2). Composant réutilisable « de présentation » :
 * - il REÇOIT le niveau à afficher par @Input ;
 * - il PRÉVIENT son parent par @Output quand le joueur veut jouer.
 * Il ne connaît ni l'API ni le routeur : c'est le parent qui décide quoi faire.
 */
@Component({
  selector: 'app-level-card',
  imports: [StarsPipe],
  templateUrl: './level-card.html',
  styleUrl: './level-card.css',
})
export class LevelCard {
  @Input({ required: true }) level!: Level;
  @Output() play = new EventEmitter<Level>();

  protected onPlay() {
    if (this.level.status !== 'locked') {
      this.play.emit(this.level);
    }
  }
}
