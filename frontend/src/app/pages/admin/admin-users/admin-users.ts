import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Role, UserWithStats } from '../../../core/models/user';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { NotificationService } from '../../../core/services/notification.service';
import { apiErrorMessage } from '../../../core/interceptors/error.interceptor';
import { passwordStrength, username } from '../../../shared/validators/validators';
import { AdminTabs } from '../../../shared/admin-tabs/admin-tabs';

/** Tableau des joueurs (maquette page 9) : CRUD complet des utilisateurs. */
@Component({
  selector: 'app-admin-users',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, AdminTabs],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css',
})
export class AdminUsers implements OnInit {
  protected readonly userService = inject(UserService);
  protected readonly auth = inject(AuthService);
  private readonly notify = inject(NotificationService);

  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    username: ['', [Validators.required, username]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, passwordStrength]],
    role: ['player' as Role, Validators.required],
  });

  ngOnInit() {
    this.userService.load().subscribe();
  }

  protected isMe(user: UserWithStats) {
    return user.id === this.auth.currentUser()?.id;
  }

  /** Couleur du rang : podium jaune, gris, rose. */
  protected rankClass(index: number) {
    return ['gold', 'silver', 'bronze'][index] ?? 'other';
  }

  protected create() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set(null);
    this.userService.create(this.form.getRawValue()).subscribe({
      next: (user) => {
        this.notify.success(`Joueur « ${user.username} » créé.`);
        this.form.reset({ username: '', email: '', password: '', role: 'player' });
      },
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }

  protected changeRole(user: UserWithStats, event: Event) {
    const role = (event.target as HTMLSelectElement).value as Role;
    this.userService.update(user.id, { role }).subscribe({
      next: () => this.notify.success(`${user.username} est maintenant ${role === 'admin' ? 'admin' : 'joueur'}.`),
      error: (err) => {
        (event.target as HTMLSelectElement).value = user.role; // annule le changement affiché
        this.notify.error(apiErrorMessage(err));
      },
    });
  }

  protected remove(user: UserWithStats) {
    if (!confirm(`Supprimer « ${user.username} » et toute sa progression ?`)) return;
    this.userService.delete(user.id).subscribe({
      next: () => this.notify.success(`Joueur « ${user.username} » supprimé.`),
      error: (err) => this.notify.error(apiErrorMessage(err)),
    });
  }
}
