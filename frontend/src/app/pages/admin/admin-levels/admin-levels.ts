import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Level } from '../../../core/models/level';
import { LevelService } from '../../../core/services/level.service';
import { NotificationService } from '../../../core/services/notification.service';
import { apiErrorMessage } from '../../../core/interceptors/error.interceptor';
import { MaskPipe } from '../../../shared/pipes/mask.pipe';
import { StarsPipe } from '../../../shared/pipes/stars.pipe';
import { AdminTabs } from '../../../shared/admin-tabs/admin-tabs';

/** Mode éditeur : liste des niveaux (maquette page 4). */
@Component({
  selector: 'app-admin-levels',
  imports: [RouterLink, MaskPipe, StarsPipe, AdminTabs],
  templateUrl: './admin-levels.html',
  styleUrl: './admin-levels.css',
})
export class AdminLevels implements OnInit {
  protected readonly levelService = inject(LevelService);
  private readonly notify = inject(NotificationService);

  ngOnInit() {
    this.levelService.load().subscribe();
  }

  protected remove(level: Level) {
    if (
      !confirm(
        `Supprimer le niveau ${level.number} « ${level.name} » ? La progression des joueurs sur ce niveau sera perdue.`,
      )
    ) {
      return;
    }
    this.levelService.delete(level.id).subscribe({
      next: () => this.notify.success(`Niveau « ${level.name} » supprimé.`),
      error: (err) => this.notify.error(apiErrorMessage(err)),
    });
  }
}
