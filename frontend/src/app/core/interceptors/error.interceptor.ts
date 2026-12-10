import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/** Message lisible à partir d'une erreur HTTP de l'API (format { error, details }). */
export function apiErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Serveur injoignable. Vérifie que l\'API est démarrée.';
    const body = err.error as { error?: string; details?: string[] } | null;
    if (body?.details?.length) return `${body.error} : ${body.details.join(' · ')}`;
    if (body?.error) return body.error;
  }
  return 'Une erreur inattendue est survenue.';
}

/**
 * Gestion centralisée des erreurs HTTP :
 * - 401 : session expirée → déconnexion et retour à la connexion ;
 * - 403, 5xx, réseau : notification ;
 * - 400, 404, 409 : laissées au composant (affichage dans le formulaire ou la page).
 * L'erreur est toujours renvoyée pour que l'appelant puisse réagir.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notify = inject(NotificationService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isLogin = req.url.endsWith('/auth/login');
      if (err.status === 401 && !isLogin && auth.isLoggedIn()) {
        auth.logout(false);
        notify.error('Session expirée : reconnecte-toi.');
        router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      } else if (err.status === 403 && !req.url.match(/\/api\/levels\/\d+$/)) {
        notify.error(apiErrorMessage(err));
      } else if (err.status === 0 || err.status >= 500) {
        notify.error(apiErrorMessage(err));
      }
      return throwError(() => err);
    }),
  );
};
