import { bootstrapApplication } from '@angular/platform-browser';
import { providePrimeNG } from 'primeng/config';

import Aura from '@primeuix/themes/aura';
import CleanTechPreset from './mypreset';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, {
  ...appConfig,
  providers: [
    ...(appConfig.providers || []),

    providePrimeNG({
      theme: {
        preset: CleanTechPreset, // tu preset personalizado
        options: {
          darkModeSelector: '.dark-mode'
        }
      }
    })
  ]
})
.catch(err => console.error(err));
