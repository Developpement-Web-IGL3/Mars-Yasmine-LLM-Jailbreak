import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Onglets de l'espace admin (Niveaux / Joueurs). */
@Component({
  selector: 'app-admin-tabs',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="tabs" aria-label="Administration">
      <a routerLink="/admin/levels" routerLinkActive="active" class="tab">Niveaux</a>
      <a routerLink="/admin/users" routerLinkActive="active" class="tab">Joueurs</a>
    </nav>
  `,
  styles: `
    .tabs { display: flex; gap: 14px; margin-bottom: 36px; }
    .tab { font-family: var(--font-pixel); font-size: 11px; text-transform: uppercase; padding: 12px 14px;
           background: var(--header); color: var(--text-3); border: var(--border); text-decoration: none !important; }
    .tab.active { background: var(--yellow); color: var(--black); }
  `,
})
export class AdminTabs {}
