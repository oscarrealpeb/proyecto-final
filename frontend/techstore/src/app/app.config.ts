// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { provideHttpClient, withInterceptors } from '@angular/common/http';

import CleanTechPreset from '../mypreset';
import { routes } from './app.routes';

import { authInterceptor } from './core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [

    // Animaciones
    provideAnimationsAsync(),

    // Rutas
    provideRouter(
      routes,
      withComponentInputBinding()
    ),

    // HTTP + INTERCEPTOR JWT
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),

    // PrimeNG con preset personalizado
    providePrimeNG({
      theme: {
        preset: CleanTechPreset,
        options: {
          darkModeSelector: 'none'
        }
      }
    })
  ]
};
