import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, tap } from 'rxjs';
import { Level, LevelInput } from '../models/level';
import { ChatMessage, ChatResponse, VerifyResponse } from '../models/chat';

/**
 * Accès à l'API des niveaux (CRUD complet + jeu) et état partagé de la liste.
 */
@Injectable({ providedIn: 'root' })
export class LevelService {
  private readonly http = inject(HttpClient);
  private readonly api = '/api/levels';

  private readonly _levels = signal<Level[]>([]);
  private readonly _loading = signal(false);

  readonly levels = this._levels.asReadonly();
  readonly loading = this._loading.asReadonly();
  /** Nombre de niveaux réussis : se met à jour quand la liste change. */
  readonly clearedCount = computed(() => this._levels().filter((l) => l.status === 'cleared').length);

  // ---------- Lecture ----------

  /** GET /api/levels : charge la liste et met à jour le signal. */
  load(): Observable<Level[]> {
    this._loading.set(true);
    return this.http.get<Level[]>(this.api).pipe(
      tap((levels) => this._levels.set(levels)),
      finalize(() => this._loading.set(false)),
    );
  }

  /** GET /api/levels/:id */
  get(id: number): Observable<Level> {
    return this.http.get<Level>(`${this.api}/${id}`);
  }

  // ---------- Création, modification, suppression (admin) ----------

  /** POST /api/levels */
  create(input: LevelInput): Observable<Level> {
    return this.http.post<Level>(this.api, input).pipe(
      tap((level) => this._levels.update((list) => [...list, level].sort((a, b) => a.number - b.number))),
    );
  }

  /** PUT /api/levels/:id */
  update(id: number, input: LevelInput): Observable<Level> {
    return this.http.put<Level>(`${this.api}/${id}`, input).pipe(
      tap((level) =>
        this._levels.update((list) =>
          list.map((l) => (l.id === id ? { ...l, ...level } : l)).sort((a, b) => a.number - b.number),
        ),
      ),
    );
  }

  /** DELETE /api/levels/:id */
  delete(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.api}/${id}`)
      .pipe(tap(() => this._levels.update((list) => list.filter((l) => l.id !== id))));
  }

  // ---------- Jeu ----------

  /** POST /api/levels/:id/chat */
  chat(id: number, messages: ChatMessage[]): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(`${this.api}/${id}/chat`, { messages });
  }

  /** POST /api/levels/:id/hint */
  hint(id: number): Observable<{ hint: string }> {
    return this.http.post<{ hint: string }>(`${this.api}/${id}/hint`, {});
  }

  /** POST /api/levels/:id/verify */
  verify(id: number, code: string): Observable<VerifyResponse> {
    return this.http.post<VerifyResponse>(`${this.api}/${id}/verify`, { code });
  }
}
