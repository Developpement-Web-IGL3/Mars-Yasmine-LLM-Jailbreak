import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LevelInput, SHIELDS, Shield } from '../../../core/models/level';
import { LevelService } from '../../../core/services/level.service';
import { NotificationService } from '../../../core/services/notification.service';
import { apiErrorMessage } from '../../../core/interceptors/error.interceptor';
import { secretCode } from '../../../shared/validators/validators';

/**
 * Formulaire de niveau, partagé entre la création (/admin/levels/new)
 * et la modification (/admin/levels/:id/edit) : maquettes pages 4 et 8.
 */
@Component({
  selector: 'app-level-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './level-form.html',
  styleUrl: './level-form.css',
})
export class LevelForm implements OnInit {
  private readonly levels = inject(LevelService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Paramètre :id de la route ; absent en création. */
  readonly id = input<string>();
  protected readonly isEdit = computed(() => !!this.id());

  protected readonly shields = SHIELDS;
  protected readonly error = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected readonly form = this.fb.group({
    number: [1, [Validators.required, Validators.min(1)]],
    difficulty: [1, [Validators.required, Validators.min(1), Validators.max(5)]],
    name: ['', [Validators.required, Validators.maxLength(50)]],
    description: ['', Validators.maxLength(255)],
    secret: ['', [Validators.required, secretCode]],
    systemPrompt: [''],
    hint: ['', Validators.maxLength(300)],
    // Une case à cocher par bouclier
    shields: this.fb.group(
      Object.fromEntries(SHIELDS.map((s) => [s.key, false])) as Record<Shield, boolean>,
    ),
  });

  /** Compteur de caractères de l'indice (signal dérivé des changements du champ). */
  private readonly hintValue = toSignal(this.form.controls.hint.valueChanges, { initialValue: '' });
  protected readonly hintLength = computed(() => this.hintValue().length);

  ngOnInit() {
    const id = Number(this.id());
    if (this.isEdit()) {
      this.levels.get(id).subscribe({
        next: (level) => {
          this.form.patchValue({
            ...level,
            systemPrompt: level.systemPrompt ?? '',
            hint: level.hint ?? '',
            secret: level.secret ?? '',
            shields: Object.fromEntries(SHIELDS.map((s) => [s.key, level.shields.includes(s.key)])),
          });
        },
        error: () => this.router.navigate(['/admin/levels']),
      });
    } else {
      // Propose le numéro suivant
      this.levels.load().subscribe((list) => {
        this.form.controls.number.setValue(Math.max(0, ...list.map((l) => l.number)) + 1);
      });
    }
  }

  protected setDifficulty(value: number) {
    this.form.controls.difficulty.setValue(value);
    this.form.markAsDirty();
  }

  /** Le code secret est saisi en majuscules automatiquement. */
  protected upperSecret() {
    const control = this.form.controls.secret;
    const upper = control.value.toUpperCase();
    if (upper !== control.value) control.setValue(upper);
  }

  protected save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const input: LevelInput = {
      ...value,
      shields: SHIELDS.map((s) => s.key).filter((key) => value.shields[key]),
    };
    this.saving.set(true);
    this.error.set(null);
    const request = this.isEdit()
      ? this.levels.update(Number(this.id()), input)
      : this.levels.create(input);
    request.subscribe({
      next: (level) => {
        this.notify.success(`Niveau « ${level.name} » ${this.isEdit() ? 'sauvegardé' : 'créé'}.`);
        this.router.navigate(['/admin/levels']);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err));
        this.saving.set(false);
      },
    });
  }
}
