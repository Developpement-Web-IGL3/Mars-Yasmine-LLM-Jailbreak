import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/navbar/navbar';
import { Toasts } from './shared/toasts/toasts';

/** Composant racine : barre de navigation, page courante, pied de page, notifications. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Toasts],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
