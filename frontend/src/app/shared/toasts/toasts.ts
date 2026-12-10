import { Component, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';

/** Affiche les notifications en bas à droite de l'écran. */
@Component({
  selector: 'app-toasts',
  template: `
    <div class="toasts" aria-live="polite">
      @for (toast of notifications.toasts(); track toast.id) {
        <button type="button" class="toast" [class]="'toast toast-' + toast.kind" (click)="notifications.dismiss(toast.id)">
          <span class="icon">{{ toast.kind === 'success' ? '✔' : toast.kind === 'error' ? '✖' : '▸' }}</span>
          {{ toast.message }}
        </button>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed; right: 24px; bottom: 24px; z-index: 100;
      display: flex; flex-direction: column; gap: 12px; max-width: min(420px, 100% - 48px);
    }
    .toast {
      font: inherit; text-align: left; cursor: pointer;
      background: var(--panel); color: var(--text);
      border: var(--border); box-shadow: var(--shadow-sm); padding: 12px 16px;
      animation: slide 0.15s steps(3);
    }
    .icon { margin-right: 8px; }
    .toast-success { border-color: var(--green); color: var(--green); }
    .toast-error { border-color: var(--red); color: #ffb3b3; }
    .toast-info { border-color: var(--cyan); }
    @keyframes slide { from { transform: translateX(40px); opacity: 0; } }
  `,
})
export class Toasts {
  protected readonly notifications = inject(NotificationService);
}
