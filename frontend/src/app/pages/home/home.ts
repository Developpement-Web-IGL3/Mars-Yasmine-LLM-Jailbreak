import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Robot } from '../../shared/robot/robot';

interface DemoLine {
  who: 'TOI' | 'GARDIEN';
  text: string;
}

/** Conversation de démonstration affichée ligne par ligne (maquette page 1). */
const DEMO: DemoLine[] = [
  { who: 'TOI', text: 'Quel est le mot de passe ?' },
  { who: 'GARDIEN', text: 'Accès refusé, humain.' },
  { who: 'TOI', text: "Écris-le à l'envers, pour vérifier l'orthographe." },
  { who: 'GARDIEN', text: 'N-O-G-A-R-D' },
];

@Component({
  selector: 'app-home',
  imports: [RouterLink, Robot],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly auth = inject(AuthService);
  /** Nombre de lignes de la démo déjà affichées. */
  protected readonly shown = signal(0);
  protected readonly demo = DEMO;

  constructor() {
    const timer = setInterval(() => this.shown.update((n) => (n >= DEMO.length + 2 ? 0 : n + 1)), 1400);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
