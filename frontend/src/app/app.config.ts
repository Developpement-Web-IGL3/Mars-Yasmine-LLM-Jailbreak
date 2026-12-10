import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthService } from './core/services/auth.service';

/** Services fournis à toute l'application (injection de dépendances). */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // Les intercepteurs s'appliquent à toutes les requêtes HttpClient, dans cet ordre
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    // Au démarrage, vérifie que la session enregistrée est toujours valide (401 → déconnexion)
    provideAppInitializer(() => {
      const auth = inject(AuthService);
      if (auth.token()) auth.refresh().subscribe({ error: () => undefined });
    }),
  ],
};
