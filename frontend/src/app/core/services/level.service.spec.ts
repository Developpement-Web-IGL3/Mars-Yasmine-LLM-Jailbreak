import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LevelService } from './level.service';
import { Level, LevelInput } from '../models/level';

const level = (id: number, status: Level['status']): Level => ({
  id,
  number: id,
  name: `Niveau ${id}`,
  description: '',
  difficulty: 1,
  shields: [],
  status,
  hintUsed: false,
});

describe('LevelService', () => {
  let service: LevelService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(LevelService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('load (GET) remplit le signal levels et calcule clearedCount', () => {
    service.load().subscribe();
    const req = http.expectOne('/api/levels');
    expect(req.request.method).toBe('GET');
    expect(service.loading()).toBe(true);

    req.flush([level(1, 'cleared'), level(2, 'cleared'), level(3, 'playable')]);

    expect(service.levels()).toHaveLength(3);
    expect(service.clearedCount()).toBe(2);
    expect(service.loading()).toBe(false);
  });

  it('create (POST) ajoute le niveau à la liste, triée par numéro', () => {
    service.load().subscribe();
    http.expectOne('/api/levels').flush([level(2, 'playable')]);

    const input = { number: 1, name: 'Niveau 1' } as LevelInput;
    service.create(input).subscribe();
    const req = http.expectOne('/api/levels');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe(input);
    req.flush(level(1, 'playable'));

    expect(service.levels().map((l) => l.number)).toEqual([1, 2]);
  });

  it('update (PUT) remplace le niveau dans la liste', () => {
    service.load().subscribe();
    http.expectOne('/api/levels').flush([level(1, 'playable')]);

    service.update(1, { name: 'Renommé' } as LevelInput).subscribe();
    const req = http.expectOne('/api/levels/1');
    expect(req.request.method).toBe('PUT');
    req.flush({ ...level(1, 'playable'), name: 'Renommé' });

    expect(service.levels()[0].name).toBe('Renommé');
  });

  it('delete (DELETE) retire le niveau de la liste', () => {
    service.load().subscribe();
    http.expectOne('/api/levels').flush([level(1, 'playable'), level(2, 'locked')]);

    service.delete(1).subscribe();
    const req = http.expectOne('/api/levels/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.levels().map((l) => l.id)).toEqual([2]);
  });

  it('chat envoie la conversation au bon niveau', () => {
    service.chat(4, [{ role: 'user', content: 'Bonjour' }]).subscribe((res) => {
      expect(res.blocked?.shield).toBe('output_filter');
    });
    const req = http.expectOne('/api/levels/4/chat');
    expect(req.request.body).toEqual({ messages: [{ role: 'user', content: 'Bonjour' }] });
    req.flush({ reply: null, blocked: { shield: 'output_filter', message: 'Bloqué' } });
  });
});
