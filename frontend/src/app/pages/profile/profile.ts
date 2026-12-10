import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserUpdate, UserWithStats } from '../../core/models/user';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { apiErrorMessage } from '../../core/interceptors/error.interceptor';
import { passwordStrength, username } from '../../shared/validators/validators';
import { ProgressBar } from '../../shared/progress-bar/progress-bar';

/** Fiche joueur : statistiques, modification du compte, suppression (maquette page 7). */
@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, DatePipe, ProgressBar],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly users = inject(UserService);
  private readonly notify = inject(NotificationService);

  protected readonly profile = signal<UserWithStats | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    username: ['', [Validators.required, username]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', passwordStrength], // facultatif : vide = inchangé
  });

  ngOnInit() {
    const me = this.auth.currentUser();
    if (!me) return;
    this.users.get(me.id).subscribe((profile) => {
      this.profile.set(profile);
      this.form.patchValue({ username: profile.username, email: profile.email });
    });
  }

  protected save() {
    const profile = this.profile();
    if (!profile || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { username, email, password } = this.form.getRawValue();
    const changes: UserUpdate = { username, email, ...(password ? { password } : {}) };
    this.saving.set(true);
    this.error.set(null);
    this.users.update(profile.id, changes).subscribe({
      next: (user) => {
        this.auth.setUser(user); // la navbar affiche aussitôt le nouveau pseudo (signal)
        this.profile.update((p) => (p ? { ...p, ...user } : p));
        this.form.controls.password.reset();
        this.notify.success('Joueur sauvegardé.');
        this.saving.set(false);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err));
        this.saving.set(false);
      },
    });
  }

  protected remove() {
    const profile = this.profile();
    if (!profile) return;
    if (!confirm('Supprimer ton joueur ? Toute ta progression sera effacée.')) return;
    this.users.delete(profile.id).subscribe(() => {
      this.notify.info('Joueur supprimé. À bientôt !');
      this.auth.logout();
    });
  }
}
