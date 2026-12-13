import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withRouterResources } from '@angular/router';

import { routes } from './app.routes';
import { ABC } from './tokens/abc.token';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, 
      withComponentInputBinding(), 
      withRouterResources()    
    ), 
    {provide: ABC, useValue: 'root abc'}
  ]
};
