import {
  ApplicationConfig,
  importProvidersFrom,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, RouterModule } from '@angular/router';

import { routes } from './app.routes';
import { injectNumbers, provideNumbers } from './tokens/my-numbers.token';
import { Config, provideConfig } from './tokens/config.token';

async function stam() {
  const myNums = injectNumbers();
  console.log('Starting stam...');
  console.log('My numbers:', myNums);
  await new Promise((resolve) => setTimeout(resolve, 5000));
  console.log('Boker Tov');
}

function stam2() {
  console.log('Starting stam2...');
}

export function appConfig(config: Config): ApplicationConfig {
  return {
    providers: [
      provideBrowserGlobalErrorListeners(),
      importProvidersFrom(RouterModule.forRoot(routes)),
      provideRouter(routes),
      // {
      //   provide: APP_INITIALIZER,
      //   useValue: stam,
      //   multi: true
      // },
      provideAppInitializer(stam),
      provideAppInitializer(stam2),
      provideNumbers(42, 30),
      provideNumbers(100),
      provideConfig(config),
    ],
  };
}
