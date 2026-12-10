import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User, UserInput, UserUpdate, UserWithStats } from '../models/user';

/** Accès à l'API des utilisateurs (CRUD complet) et état de la liste admin. */
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly api = '/api/users';

  private readonly _users = signal<UserWithStats[]>([]);
  readonly users = this._users.asReadonly();

  /** GET /api/users (admin) */
  load(): Observable<UserWithStats[]> {
    return this.http.get<UserWithStats[]>(this.api).pipe(tap((users) => this._users.set(users)));
  }

  /** GET /api/users/:id */
  get(id: number): Observable<UserWithStats> {
    return this.http.get<UserWithStats>(`${this.api}/${id}`);
  }

  /** POST /api/users (admin) */
  create(input: UserInput): Observable<User> {
    return this.http.post<User>(this.api, input).pipe(
      tap((user) =>
        this._users.update((list) => [
          ...list,
          { ...user, levelsCompleted: 0, hintsUsed: 0, messagesSent: 0, totalLevels: list[0]?.totalLevels ?? 0 },
        ]),
      ),
    );
  }

  /** PUT /api/users/:id */
  update(id: number, changes: UserUpdate): Observable<User> {
    return this.http
      .put<User>(`${this.api}/${id}`, changes)
      .pipe(tap((user) => this._users.update((list) => list.map((u) => (u.id === id ? { ...u, ...user } : u)))));
  }

  /** DELETE /api/users/:id */
  delete(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.api}/${id}`)
      .pipe(tap(() => this._users.update((list) => list.filter((u) => u.id !== id))));
  }
}
