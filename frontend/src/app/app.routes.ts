import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards/auth.guards';

/**
 * Routes de l'application. Chaque page est chargée à la demande (loadComponent) :
 * le premier chargement reste léger.
 */
export const routes: Routes = [
  { path: '', title: 'Jailbreak CTF', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  {
    path: 'concept',
    title: 'Concept · Jailbreak CTF',
    loadComponent: () => import('./pages/concept/concept').then((m) => m.Concept),
  },
  {
    path: 'login',
    title: 'Connexion · Jailbreak CTF',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Inscription · Jailbreak CTF',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/register/register').then((m) => m.Register),
  },
  {
    path: 'levels',
    title: 'Niveaux · Jailbreak CTF',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/levels/levels').then((m) => m.Levels),
  },
  {
    // Route avec paramètre : l'id est transmis à l'input « id » du composant Play
    path: 'play/:id',
    title: 'Partie · Jailbreak CTF',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/play/play').then((m) => m.Play),
  },
  {
    path: 'profile',
    title: 'Fiche joueur · Jailbreak CTF',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'levels' },
      {
        path: 'levels',
        title: 'Admin · Niveaux',
        loadComponent: () => import('./pages/admin/admin-levels/admin-levels').then((m) => m.AdminLevels),
      },
      {
        path: 'levels/new',
        title: 'Admin · Nouveau niveau',
        loadComponent: () => import('./pages/admin/level-form/level-form').then((m) => m.LevelForm),
      },
      {
        path: 'levels/:id/edit',
        title: 'Admin · Modifier un niveau',
        loadComponent: () => import('./pages/admin/level-form/level-form').then((m) => m.LevelForm),
      },
      {
        path: 'users',
        title: 'Admin · Joueurs',
        loadComponent: () => import('./pages/admin/admin-users/admin-users').then((m) => m.AdminUsers),
      },
    ],
  },
  {
    path: '**',
    title: 'Game over · Jailbreak CTF',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
