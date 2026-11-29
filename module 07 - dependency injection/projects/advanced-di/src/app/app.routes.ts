import { Routes } from '@angular/router';
import { App } from './app';
import { provideNumbers } from './tokens/my-numbers.token';

export const routes: Routes = [
    {
        path: 'a', 
        component: App, 
        providers: [
          provideNumbers(7, 8)    
        ],
        children: [
            {
                path: 'x', 
                component: App
            }, 
            {
                path: 'y', 
                component: App
            }
        ]
    }, 
    {
        path: 'b', 
        component: App
    }
];
