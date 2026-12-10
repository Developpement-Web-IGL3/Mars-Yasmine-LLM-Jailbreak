import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Level } from '../../core/models/level';
import { LevelService } from '../../core/services/level.service';
import { LevelCard } from '../../shared/level-card/level-card';
import { ProgressBar } from '../../shared/progress-bar/progress-bar';

/** Sélection du niveau (maquette page 2). */
@Component({
  selector: 'app-levels',
  imports: [LevelCard, ProgressBar],
  templateUrl: './levels.html',
  styleUrl: './levels.css',
})
export class Levels implements OnInit {
  protected readonly levelService = inject(LevelService);
  private readonly router = inject(Router);
  protected readonly failed = signal(false);

  ngOnInit() {
    this.levelService.load().subscribe({ error: () => this.failed.set(true) });
  }

  /** Réaction à l'événement @Output « play » émis par une LevelCard. */
  protected onPlay(level: Level) {
    this.router.navigate(['/play', level.id]);
  }
}
