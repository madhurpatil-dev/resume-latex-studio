import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent)
  .then(() => {
    if (!isDevMode() && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('service-worker.js')
        .catch((error: unknown) => console.warn('Offline support could not be enabled.', error));
    }
  })
  .catch((error: unknown) => console.error('Application bootstrap failed.', error));
