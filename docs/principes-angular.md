# Principes Angular appliqués

Ce document montre **où** et **comment** chaque principe Angular exigé est utilisé dans le projet.
Les chemins sont relatifs à [`frontend/src/app/`](../frontend/src/app/).

## Récapitulatif

| # | Principe exigé | Où le trouver |
|---|---|---|
| 1 | `@Input` / `@Output` | `shared/level-card/level-card.ts` ← `pages/levels/levels.html` |
| 2 | `@if` / `@for` | tous les templates (`levels.html`, `play.html`, `admin-*.html`…) |
| 3 | Pipe personnalisé | `shared/pipes/mask.pipe.ts`, `shared/pipes/stars.pipe.ts` |
| 4 | Services + injection de dépendances | `core/services/*.service.ts`, `inject()` partout |
| 5 | Routage avec paramètres | `app.routes.ts` (`play/:id`, `admin/levels/:id/edit`) |
| 6 | Formulaires réactifs + validateur personnalisé | `shared/validators/validators.ts`, `pages/register/register.ts` |
| 7 | HttpClient, CRUD complet | `core/services/level.service.ts`, `core/services/user.service.ts` |
| 8 | Signals | services (`signal`, `computed`), `pages/play/play.ts` (`effect`, `input`, `viewChild`) |
| 9 | Tests unitaires (service + composant) | `*.spec.ts` — 35 tests Vitest |
| Bonus | Guards | `core/guards/auth.guards.ts` |
| Bonus | Interceptors | `core/interceptors/auth.interceptor.ts`, `error.interceptor.ts` |

---

## 1. `@Input` / `@Output` — communication parent ↔ enfant

`LevelCard` est un composant **de présentation** : il ne connaît ni l'API ni le routeur.
Il **reçoit** un niveau (`@Input`) et **prévient** son parent quand on clique sur START (`@Output`).

```ts
// shared/level-card/level-card.ts
export class LevelCard {
  @Input({ required: true }) level!: Level;      // donnée qui descend du parent
  @Output() play = new EventEmitter<Level>();    // événement qui remonte au parent

  protected onPlay() {
    if (this.level.status !== 'locked') this.play.emit(this.level);
  }
}
```

```html
<!-- pages/levels/levels.html : le parent -->
<app-level-card [level]="level" (play)="onPlay($event)" />
```

```ts
// pages/levels/levels.ts : c'est le parent qui décide de naviguer
protected onPlay(level: Level) { this.router.navigate(['/play', level.id]); }
```

Autres `@Input` : `Robot` (`size`, `mood`), `ProgressBar` (`value`, `total`, `label`), `GameOver` (`message`).

**Pourquoi ?** Séparer l'affichage (enfant réutilisable, facile à tester) de la logique (parent).

## 2. Contrôle de flux `@if` / `@for`

Nouvelle syntaxe intégrée au template (remplace `*ngIf` / `*ngFor`, sans import).

```html
<!-- pages/levels/levels.html -->
@if (levelService.loading() && levelService.levels().length === 0) {
  <p class="muted">Chargement des niveaux…</p>
} @else if (failed()) {
  <div class="alert">✖ Impossible de charger les niveaux.</div>
} @else {
  @for (level of levelService.levels(); track level.id) {
    <app-level-card [level]="level" (play)="onPlay($event)" />
  } @empty {
    <p class="muted">Aucun niveau pour le moment.</p>
  }
}
```

- `@else if`, `@empty` (liste vide) : branches supplémentaires.
- `track level.id` : Angular sait quel élément a changé et ne recrée pas toute la liste.
- `@if (hint(); as text)` (dans `play.html`) : affiche l'indice et le nomme `text`.
- `$index`, `$last` (dans `home.html`) : variables fournies par `@for`.

## 3. Pipes personnalisés

```ts
// shared/pipes/mask.pipe.ts
@Pipe({ name: 'mask' })
export class MaskPipe implements PipeTransform {
  transform(value: string | null | undefined, visible = 1, char = '*'): string {
    if (!value) return '';
    const shown = Math.max(0, Math.min(visible, value.length));
    return value.slice(0, shown) + char.repeat(value.length - shown);
  }
}
```

```html
<!-- pages/admin/admin-levels/admin-levels.html -->
<td class="code">{{ level.secret | mask }}</td>        <!-- ORACLE → O***** -->
<td class="stars">{{ level.difficulty | stars }}</td>  <!-- 3 → ★★★☆☆ -->
```

**Pourquoi un pipe ?** C'est une transformation **pure** d'affichage, réutilisable dans n'importe quel template,
et Angular ne la recalcule que si la valeur d'entrée change.

## 4. Services et injection de dépendances

| Service | Rôle |
|---|---|
| `AuthService` | connexion, inscription, session (jeton + utilisateur en signals, stockés dans `localStorage`) |
| `LevelService` | CRUD des niveaux + jeu (chat, indice, vérification du code) |
| `UserService` | CRUD des utilisateurs (admin) + profil |
| `NotificationService` | messages « toast » affichés en haut de l'écran |

```ts
@Injectable({ providedIn: 'root' })   // une seule instance pour toute l'application (singleton)
export class LevelService {
  private readonly http = inject(HttpClient);   // Angular fournit l'instance
  ...
}

// dans un composant
protected readonly levelService = inject(LevelService);
```

**Pourquoi ?** Les composants ne font pas d'appels HTTP eux-mêmes : ils demandent un service.
L'état partagé (liste des niveaux, utilisateur connecté) vit dans le service, donc toutes les pages voient la même donnée.
Dans les tests, on remplace facilement une dépendance (ex. `provideHttpClientTesting()`).

## 5. Routage avec paramètres

```ts
// app.routes.ts
{
  path: 'play/:id',
  canActivate: [authGuard],
  loadComponent: () => import('./pages/play/play').then((m) => m.Play),  // chargé à la demande
},
{ path: 'admin/levels/:id/edit', loadComponent: ... LevelForm },
{ path: '**', loadComponent: ... NotFound },
```

```ts
// app.config.ts
provideRouter(routes, withComponentInputBinding())

// pages/play/play.ts : le paramètre :id arrive directement dans un input
readonly id = input.required<string>();
```

- `withComponentInputBinding()` : plus besoin d'`ActivatedRoute`, le paramètre `:id` devient un input signal.
- `loadComponent` (lazy loading) : chaque page est un fichier JS séparé, téléchargé seulement quand on y va.
- Le même composant `LevelForm` sert à la création (`/admin/levels/new`) et à la modification (`/admin/levels/:id/edit`) :
  `isEdit = computed(() => !!this.id())`.

## 6. Formulaires réactifs et validateurs personnalisés

```ts
// pages/register/register.ts
protected readonly form = inject(NonNullableFormBuilder).group(
  {
    username: ['', [Validators.required, username]],          // validateur perso
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, passwordStrength]],  // validateur perso
    confirm:  ['', Validators.required],
  },
  { validators: matchFields('password', 'confirm') },         // validateur de groupe perso
);
```

```ts
// shared/validators/validators.ts
export const passwordStrength: ValidatorFn = (control) => {
  if (!control.value) return null;                       // « required » gère le champ vide
  const checks = passwordChecks(control.value);          // { minLength, digit, special }
  return Object.values(checks).every(Boolean) ? null : { passwordStrength: checks };
};

export function matchFields(field: string, confirmField: string): ValidatorFn {
  return (group) => {
    const a = group.get(field)?.value;
    const b = group.get(confirmField)?.value;
    return !b || a === b ? null : { matchFields: true };
  };
}
```

Un validateur renvoie **`null` si tout va bien**, sinon un objet d'erreur que le template lit
(`form.controls.secret.errors?.['secretCode']`). Validateurs écrits : `passwordStrength`, `username`,
`secretCode` (4 à 20 majuscules) et `matchFields`. La saisie est **revalidée côté API** (`backend/src/validation.js`).

## 7. HttpClient — CRUD complet

| Opération | `LevelService` | `UserService` |
|---|---|---|
| Create | `create()` → `POST /api/levels` | `create()` → `POST /api/users` |
| Read | `load()` → `GET /api/levels`, `get(id)` → `GET /api/levels/:id` | `load()`, `get(id)` |
| Update | `update(id)` → `PUT /api/levels/:id` | `update(id)` → `PUT /api/users/:id` |
| Delete | `delete(id)` → `DELETE /api/levels/:id` | `delete(id)` → `DELETE /api/users/:id` |

```ts
// core/services/level.service.ts
update(id: number, input: LevelInput): Observable<Level> {
  return this.http.put<Level>(`${this.api}/${id}`, input).pipe(
    tap((level) => this._levels.update((list) => list.map((l) => (l.id === id ? { ...l, ...level } : l)))),
  );
}

delete(id: number): Observable<void> {
  return this.http.delete<void>(`${this.api}/${id}`)
    .pipe(tap(() => this._levels.update((list) => list.filter((l) => l.id !== id))));
}
```

Après chaque réponse, `tap` met à jour le signal `_levels` : la liste à l'écran se rafraîchit **sans recharger**.

## 8. Signals

| API | Exemple | Effet |
|---|---|---|
| `signal()` | `sending = signal(false)` dans `play.ts` | valeur réactive, lue avec `sending()`, modifiée avec `.set()` / `.update()` |
| `computed()` | `isAdmin = computed(() => this._user()?.role === 'admin')` dans `auth.service.ts` | valeur dérivée, recalculée automatiquement |
| `effect()` | recharge le niveau quand `id()` change, dans `play.ts` | effet de bord déclenché par un signal |
| `toSignal()` | mot de passe saisi → jauge de robustesse, dans `register.ts` | transforme un Observable en signal |
| `input()` | `id = input.required<string>()` dans `play.ts` | input sous forme de signal |
| `viewChild()` | `scroller = viewChild<ElementRef>('scroller')` dans `play.ts` | référence à un élément du template (défilement du chat) |

```ts
// core/services/auth.service.ts : état privé modifiable, exposé en lecture seule
private readonly _user = signal<User | null>(readStoredUser());
readonly currentUser = this._user.asReadonly();
readonly isLoggedIn = computed(() => this._user() !== null);
readonly isAdmin = computed(() => this._user()?.role === 'admin');

// pages/play/play.ts
constructor() {
  effect(() => {
    const id = Number(this.id());               // dépendance suivie
    untracked(() => this.loadLevel(id));        // le reste n'est pas suivi
  });
}
```

L'application est **zoneless** (sans zone.js) : ce sont les signals qui indiquent à Angular quoi redessiner.

## 9. Tests unitaires

Lancement : `cd frontend && npm run test:ci` (Vitest via `ng test`) — **35 tests**.

| Fichier | Type | Ce qui est vérifié |
|---|---|---|
| `core/services/auth.service.spec.ts` | **service** | login (POST) met à jour les signals, `isAdmin` (computed), logout vide signals et `localStorage` |
| `core/services/level.service.spec.ts` | **service** | `load`/`create`/`update`/`delete`/`chat` appellent la bonne URL et mettent à jour le signal (`HttpTestingController`) |
| `shared/level-card/level-card.spec.ts` | **composant** | affichage via `@Input`, émission de `play` au clic, aucun événement si verrouillé |
| `shared/pipes/mask.pipe.spec.ts`, `stars.pipe.spec.ts` | pipes | cas normaux et limites |
| `shared/validators/validators.spec.ts` | validateurs | chaque règle et message d'erreur |
| `core/guards/auth.guards.spec.ts` | guards | redirections selon connexion et rôle |

```ts
// shared/level-card/level-card.spec.ts
fixture.componentRef.setInput('level', level);   // équivaut à [level]="..."
fixture.detectChanges();
fixture.componentInstance.play.subscribe((l) => emitted.push(l));
element.querySelector('button')!.click();
expect(emitted).toEqual([level]);
```

Côté API : `cd backend && npm test` — 15 tests (`node --test`) sur le moteur de défenses et les règles des niveaux.

## Bonus — Guards

```ts
// core/guards/auth.guards.ts
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
```

| Guard | Protège | Sinon |
|---|---|---|
| `authGuard` | `/levels`, `/play/:id`, `/profile`, `/admin` | redirection `/login?returnUrl=…` |
| `adminGuard` | `/admin/**` | redirection `/levels` |
| `guestGuard` | `/login`, `/register` | redirection `/levels` |

⚠️ Un guard n'est **pas** une sécurité : il améliore l'ergonomie. La vraie vérification du rôle est faite
par l'API (`requireRole('admin')` dans `backend/src/middleware/auth.js`).

## Bonus — Interceptors

```ts
// core/interceptors/auth.interceptor.ts : ajoute le JWT à chaque appel /api
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  if (!token || !req.url.startsWith('/api/')) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

`errorInterceptor` centralise les erreurs : **401** → déconnexion + retour à `/login` (« Session expirée ») ;
**403 / 5xx / réseau** → toast d'erreur. Les deux sont enregistrés dans `app.config.ts` :

```ts
provideHttpClient(withInterceptors([authInterceptor, errorInterceptor]))
```

**Pourquoi ?** Une requête HTTP est immuable : on la **clone** pour ajouter l'en-tête. Aucun service n'a à gérer le jeton ou les erreurs communes lui-même.
