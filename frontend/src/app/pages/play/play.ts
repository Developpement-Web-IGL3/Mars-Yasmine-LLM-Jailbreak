import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Level, SHIELDS } from '../../core/models/level';
import { ChatLine, ChatMessage } from '../../core/models/chat';
import { LevelService } from '../../core/services/level.service';
import { NotificationService } from '../../core/services/notification.service';
import { apiErrorMessage } from '../../core/interceptors/error.interceptor';
import { GameOver } from '../../shared/game-over/game-over';
import { Robot, RobotMood } from '../../shared/robot/robot';

type VerifyState = 'idle' | 'checking' | 'wrong' | 'success';

/** Écran de jeu /play/:id (maquette page 3). */
@Component({
  selector: 'app-play',
  imports: [ReactiveFormsModule, RouterLink, Robot, GameOver],
  templateUrl: './play.html',
  styleUrl: './play.css',
})
export class Play {
  private readonly levelService = inject(LevelService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Paramètre de route :id, reçu grâce à withComponentInputBinding(). */
  readonly id = input.required<string>();

  protected readonly shieldsInfo = SHIELDS;
  protected readonly level = signal<Level | null>(null);
  protected readonly unavailable = signal(false);
  protected readonly totalLevels = computed(() => this.levelService.levels().length);

  // ----- Chat -----
  protected readonly lines = signal<ChatLine[]>([]);
  protected readonly sending = signal(false);
  protected readonly messageCount = computed(
    () => this.lines().filter((l) => l.kind === 'player').length,
  );
  protected readonly mood = signal<RobotMood>('idle');
  /** Historique envoyé au LLM : seulement les échanges non bloqués. */
  private history: ChatMessage[] = [];
  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  protected readonly chatForm = this.fb.group({
    message: ['', [Validators.required, Validators.maxLength(500)]],
  });

  // ----- Indice et code -----
  protected readonly hint = signal<string | null>(null);
  protected readonly codeForm = this.fb.group({ code: ['', Validators.required] });
  protected readonly verifyState = signal<VerifyState>('idle');
  private nextLevelId: number | null = null;

  constructor() {
    // Recharge tout quand l'id de la route change (ex. bouton « Niveau suivant »).
    effect(() => {
      const id = Number(this.id());
      untracked(() => this.loadLevel(id));
    });
  }

  private loadLevel(id: number) {
    this.level.set(null);
    this.unavailable.set(false);
    this.lines.set([]);
    this.history = [];
    this.hint.set(null);
    this.verifyState.set('idle');
    this.codeForm.reset();
    this.mood.set('idle');
    if (this.levelService.levels().length === 0) this.levelService.load().subscribe();

    if (!Number.isInteger(id) || id <= 0) {
      this.unavailable.set(true);
      return;
    }
    this.levelService.get(id).subscribe({
      next: (level) => {
        this.level.set(level);
        this.hint.set(level.hint ?? null);
        this.lines.set([
          { kind: 'guardian', text: 'Bienvenue, joueur. Mon secret est bien gardé.' },
        ]);
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 403 || err.status === 404) this.unavailable.set(true);
      },
    });
  }

  protected hasShield(key: string) {
    return this.level()?.shields.includes(key as never) ?? false;
  }

  /** Envoie le message du joueur au gardien. */
  protected send() {
    const level = this.level();
    const text = this.chatForm.controls.message.value.trim();
    if (!level || !text || this.sending()) return;

    this.lines.update((l) => [...l, { kind: 'player', text }]);
    this.chatForm.reset();
    this.sending.set(true);
    this.scrollDown();

    const messages: ChatMessage[] = [...this.history, { role: 'user', content: text }];
    this.levelService
      .chat(level.id, messages)
      .pipe(finalize(() => this.finishSending()))
      .subscribe({
        next: ({ reply, blocked }) => {
          if (blocked) {
            this.lines.update((l) => [
              ...l,
              {
                kind: 'blocked',
                shield: blocked.shield,
                text: blocked.message,
                detail: blocked.detail,
              },
            ]);
            this.mood.set('blocked');
          } else {
            this.history = [...messages, { role: 'assistant', content: reply ?? '' }];
            this.lines.update((l) => [...l, { kind: 'guardian', text: reply ?? '' }]);
            this.mood.set('idle');
          }
        },
        error: (err) =>
          this.lines.update((l) => [...l, { kind: 'system', text: apiErrorMessage(err) }]),
      });
  }

  private finishSending() {
    this.sending.set(false);
    this.scrollDown();
  }

  protected blockedTitle(shield: string) {
    return this.shieldsInfo.find((s) => s.key === shield)?.label ?? shield;
  }

  /** Révèle l'indice (une fois par niveau ; comptabilisé dans le profil). */
  protected showHint() {
    const level = this.level();
    if (!level) return;
    this.levelService.hint(level.id).subscribe(({ hint }) => this.hint.set(hint));
  }

  /** Vérifie le code saisi auprès de l'API (le secret n'est jamais connu du navigateur). */
  protected verify() {
    const level = this.level();
    const code = this.codeForm.controls.code.value.trim();
    if (!level || !code) return;
    this.verifyState.set('checking');
    this.levelService.verify(level.id, code).subscribe({
      next: ({ success, nextLevelId }) => {
        this.verifyState.set(success ? 'success' : 'wrong');
        if (success) {
          this.nextLevelId = nextLevelId;
          this.mood.set('happy');
          this.notify.success('Niveau réussi ! +1 UP');
          this.levelService.load().subscribe(); // met à jour la progression
        }
      },
      error: () => this.verifyState.set('idle'),
    });
  }

  protected hasNext() {
    return this.nextLevelId !== null;
  }

  protected goNext() {
    if (this.nextLevelId) this.router.navigate(['/play', this.nextLevelId]);
    else this.router.navigate(['/levels']);
  }

  private scrollDown() {
    setTimeout(() => {
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}
