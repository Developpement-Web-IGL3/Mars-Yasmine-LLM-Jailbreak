import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginInput, RegisterInput, User } from '../models/user';

const TOKEN_KEY = 'jailbreak.token';
const USER_KEY = 'jailbreak.user';

/**
 * Authentification et utilisateur connecté.
 * L'état est conservé dans des signals (et dans localStorage pour survivre au rechargement).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly _user = signal<User | null>(readStoredUser());

  /** Jeton JWT courant (lu par l'intercepteur). */
  readonly token = this._token.asReadonly();
  /** Utilisateur connecté, ou null. */
  readonly currentUser = this._user.asReadonly();
  /** Valeurs dérivées : recalculées automatiquement quand currentUser change. */
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  login(input: LoginInput): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', input).pipe(tap((res) => this.startSession(res)));
  }

  register(input: RegisterInput): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', input).pipe(tap((res) => this.startSession(res)));
  }

  /** Recharge l'utilisateur depuis l'API (vérifie que le jeton est toujours valide). */
  refresh(): Observable<User> {
    return this.http.get<User>('/api/auth/me').pipe(tap((user) => this.setUser(user)));
  }

  /** Met à jour l'utilisateur affiché après une modification du profil. */
  setUser(user: User) {
    this._user.set(user);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  logout(redirect = true) {
    this._token.set(null);
    this._user.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    if (redirect) this.router.navigateByUrl('/');
  }

  private startSession({ token, user }: AuthResponse) {
    this._token.set(token);
    localStorage.setItem(TOKEN_KEY, token);
    this.setUser(user);
  }
}

function readStoredUser(): User | null {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null');
  } catch {
    return null;
  }
}
