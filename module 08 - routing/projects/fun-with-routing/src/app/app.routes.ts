import { Routes } from '@angular/router';
import { ABC } from './tokens/abc.token';
import Account from './pages/account/account';

export const routes: Routes = [
    {path: '', redirectTo: 'home', pathMatch: 'full'},
    { path: 'home', 
        loadComponent: () => import('./pages/home/home'),
        providers: [
            { provide: ABC, useValue: 'home abc' }
        ]
     }, 
    { path: 'account',
        loadComponent: () => import('./pages/account/account'), 
        loadChildren: () => import('./pages/account/account.routes').then(m => m.AccountRoutes)      
    }, 
    { path: 'movies', 
        loadComponent: () => import('./pages/movies-list/movies-list'), 
        children: [
            { path: ':index', loadComponent: () => import('./pages/movie-details/movie-details') }
        ]
    }, 
];
