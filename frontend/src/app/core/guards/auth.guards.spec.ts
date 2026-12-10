import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './auth.guards';

/** Simule une session enregistrée dans localStorage (lue par AuthService à sa création). */
function session(role: 'player' | 'admin' | null) {
  localStorage.clear();
  if (role) {
    localStorage.setItem('jailbreak.token', 'jwt');
    localStorage.setItem(
      'jailbreak.user',
      JSON.stringify({ id: 1, username: 'x', email: 'x@x.fr', role, createdAt: '' }),
    );
  }
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
}

const run = (guard: typeof authGuard, url = '/levels') =>
  TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
  );

const serialize = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

describe('Guards', () => {
  it('authGuard laisse passer un utilisateur connecté', () => {
    session('player');
    expect(run(authGuard)).toBe(true);
  });

  it('authGuard redirige un visiteur vers /login avec returnUrl', () => {
    session(null);
    expect(serialize(run(authGuard, '/play/3'))).toBe('/login?returnUrl=%2Fplay%2F3');
  });

  it('adminGuard renvoie un joueur vers /levels', () => {
    session('player');
    expect(serialize(run(adminGuard))).toBe('/levels');
  });

  it('adminGuard laisse passer un admin', () => {
    session('admin');
    expect(run(adminGuard)).toBe(true);
  });

  it('guestGuard renvoie un utilisateur connecté vers /levels', () => {
    session('player');
    expect(serialize(run(guestGuard))).toBe('/levels');
  });
});
