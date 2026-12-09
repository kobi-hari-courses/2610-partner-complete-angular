import { Routes } from '@angular/router';
import { ABC } from './tokens/abc.token';

export const routes: Routes = [
    {path: '', redirectTo: 'home', pathMatch: 'full'},
    { path: 'home', 
        loadComponent: () => import('./pages/home/home'),
        providers: [
            { provide: ABC, useValue: 'home abc' }
        ]
     }, 
    { path: 'account', loadComponent: () => import('./pages/account/account') }, 
    { path: 'movies', loadComponent: () => import('./pages/movies-list/movies-list') }, 
    { path: 'movies/:index', loadComponent: () => import('./pages/movie-details/movie-details') }
];
