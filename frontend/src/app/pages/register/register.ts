import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { apiErrorMessage } from '../../core/interceptors/error.interceptor';
import { matchFields, passwordChecks, passwordStrength, username } from '../../shared/validators/validators';

/** Inscription d'un nouveau joueur (maquette page 6). */
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  protected readonly error = signal<string | null>(null);
  protected readonly submitting = signal(false);

  /** Formulaire réactif : validateurs intégrés + validateurs personnalisés. */
  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      username: ['', [Validators.required, username]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, passwordStrength]],
      confirm: ['', Validators.required],
    },
    { validators: matchFields('password', 'confirm') },
  );

  /** Le mot de passe saisi, sous forme de signal, pour la jauge et la liste des règles. */
  private readonly password = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });
  protected readonly checks = computed(() => passwordChecks(this.password()));
  protected readonly score = computed(() => Object.values(this.checks()).filter(Boolean).length);
  protected readonly scoreLabel = computed(() => ['', 'FAIBLE', 'PRESQUE !', 'PARFAIT !'][this.score()]);

  protected showError(name: 'username' | 'email' | 'password' | 'confirm') {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { username, email, password } = this.form.getRawValue();
    this.submitting.set(true);
    this.error.set(null);
    this.auth.register({ username, email, password }).subscribe({
      next: ({ user }) => {
        this.notify.success(`Bienvenue, ${user.username} ! Le niveau 1 t'attend.`);
        this.router.navigateByUrl('/levels');
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err));
        this.submitting.set(false);
      },
    });
  }
}
