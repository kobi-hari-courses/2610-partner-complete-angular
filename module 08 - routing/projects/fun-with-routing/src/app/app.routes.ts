import { Routes } from '@angular/router';
import { ABC } from './tokens/abc.token';
import { authGuard } from './guards/auth-guard';
import { movieResolver } from './resolves/movie-resolver';

export const routes: Routes = [
    {path: '', redirectTo: 'home', pathMatch: 'full'},
    { path: 'home', 
        loadComponent: () => import('./pages/home/home'),
        canActivate: [authGuard],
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
            { 
                path: ':index', 
                loadComponent: () => import('./pages/movie-details/movie-details'),
                resolve: {
                    pi: async () => {
                        await new Promise(resolve => setTimeout(resolve, 3000));
                        return 3.14;
                    }, 
                    caption: () => 'hello world', 
                    movie: movieResolver
                } 
             }, 
            { 
                path: ':index/edit', 
                loadComponent: () => import('./pages/movie-edit/movie-edit'),
                canActivate: [
                  authGuard
                ]
            
            }
        ]
    }, 
];
