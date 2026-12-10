import { Component, Input } from '@angular/core';

export type RobotMood = 'idle' | 'happy' | 'blocked' | 'off';

/**
 * Robot gardien dessiné en pixels (SVG). Composant réutilisable :
 * accueil, page de jeu, écran GAME OVER.
 */
@Component({
  selector: 'app-robot',
  template: `
    <svg
      [attr.width]="size"
      [attr.height]="size * 1.15"
      viewBox="0 0 20 23"
      shape-rendering="crispEdges"
      role="img"
      [attr.aria-label]="'Robot gardien (' + mood + ')'"
    >
      <!-- antenne -->
      <rect x="9" y="0" width="2" height="2" [attr.fill]="mood === 'off' ? '#3d2f80' : '#ff4fa3'" />
      <rect x="9.5" y="2" width="1" height="2" fill="#000" />
      <!-- tête -->
      <rect x="1" y="4" width="18" height="18" fill="#000" />
      <rect x="2" y="5" width="16" height="16" fill="#c9c5e8" />
      <rect x="4" y="7" width="12" height="12" fill="#8f89b8" />
      <!-- yeux -->
      @switch (mood) {
        @case ('happy') {
          <rect x="6" y="10" width="3" height="1" fill="#5cff7a" />
          <rect x="11" y="10" width="3" height="1" fill="#5cff7a" />
          <rect x="7" y="15" width="6" height="1" fill="#000" />
          <rect x="6" y="14" width="1" height="1" fill="#000" />
          <rect x="13" y="14" width="1" height="1" fill="#000" />
        }
        @case ('blocked') {
          <rect x="6" y="9" width="3" height="3" fill="#ff5a5a" />
          <rect x="11" y="9" width="3" height="3" fill="#ff5a5a" />
          <rect x="7" y="15" width="6" height="2" fill="#000" />
        }
        @case ('off') {
          <rect x="6" y="10" width="3" height="1" fill="#000" />
          <rect x="11" y="10" width="3" height="1" fill="#000" />
          <rect x="7" y="15" width="6" height="1" fill="#000" />
        }
        @default {
          <rect class="eye" x="6" y="9" width="3" height="3" fill="#ffd23f" />
          <rect class="eye" x="11" y="9" width="3" height="3" fill="#ffd23f" />
          <rect x="7" y="15" width="6" height="1" fill="#000" />
        }
      }
    </svg>
  `,
  styles: `
    :host { display: inline-block; line-height: 0; }
    .eye { animation: blink 4s infinite; transform-origin: center; transform-box: fill-box; }
    @keyframes blink { 0%, 94%, 100% { transform: scaleY(1); } 97% { transform: scaleY(0.1); } }
  `,
})
export class Robot {
  /** Largeur en pixels. */
  @Input() size = 72;
  /** Expression du robot. */
  @Input() mood: RobotMood = 'idle';
}
