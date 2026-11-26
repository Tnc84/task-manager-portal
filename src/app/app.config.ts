import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { actorInterceptor } from './interceptors/actor.interceptor';

/**
 * Application Configuration
 *
 * Centralized configuration for dependency injection
 * Following Angular's standalone API approach
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([actorInterceptor]))
  ]
};
