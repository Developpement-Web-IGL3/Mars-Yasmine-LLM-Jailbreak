import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { AuthResponse } from '../models/user';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  const response: AuthResponse = {
    token: 'jwt-de-test',
    user: { id: 2, username: 'neo_42', email: 'neo42@mail.com', role: 'player', createdAt: '2026-12-10' },
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify()); // aucune requête inattendue

  it("n'a pas d'utilisateur au départ", () => {
    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('login appelle POST /api/auth/login et met à jour les signals', () => {
    service.login({ email: 'neo42@mail.com', password: 'Neo12345!' }).subscribe();

    const req = http.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'neo42@mail.com', password: 'Neo12345!' });
    req.flush(response);

    expect(service.currentUser()?.username).toBe('neo_42');
    expect(service.token()).toBe('jwt-de-test');
    expect(service.isLoggedIn()).toBe(true);
    expect(service.isAdmin()).toBe(false);
    expect(localStorage.getItem('jailbreak.token')).toBe('jwt-de-test');
  });

  it('isAdmin est vrai pour un compte admin (computed)', () => {
    service.register({ username: 'boss', email: 'b@ctf.local', password: 'Admin123!' }).subscribe();
    http.expectOne('/api/auth/register').flush({ ...response, user: { ...response.user, role: 'admin' } });
    expect(service.isAdmin()).toBe(true);
  });

  it('logout vide les signals et le localStorage', () => {
    service.login({ email: 'neo42@mail.com', password: 'Neo12345!' }).subscribe();
    http.expectOne('/api/auth/login').flush(response);

    service.logout(false);

    expect(service.currentUser()).toBeNull();
    expect(service.token()).toBeNull();
    expect(localStorage.getItem('jailbreak.token')).toBeNull();
  });
});
