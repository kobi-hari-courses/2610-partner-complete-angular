import { nonBlocking, Routes } from '@angular/router';
import { ABC } from './tokens/abc.token';
import { authGuard } from './guards/auth-guard';
import { movieResolver } from './resolves/movie-resolver';
import { computed, inject, resource } from '@angular/core';
import { MoviesService } from './services/movies.service';
import { AuthService } from './services/auth.service';
import { Movie } from './models/movie.model';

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
                resources: routerCtx => {
                    const moviesService = inject(MoviesService);
                    const index = computed(() => Number(routerCtx.params()['index']));
                    const authService = inject(AuthService);
                    const isLoggedIn = authService.isLoggedIn;

                    return {
                        double: resource({
                            params: index, 
                            loader: async x => x.params * 2
                        }), 
                        movie: resource({
                            params: () => ({index: index(), isLoggedIn: isLoggedIn()}), 
                            loader: async x => {
                                await new Promise(resolve => setTimeout(resolve, 2000));
                                const res = moviesService.movies()[x.params.index];
                                if (x.params.isLoggedIn) return res;

                                const alternativeMovie: Movie = {
                                    title: '**********', 
                                    description: '**********', 
                                    director: '**********', 
                                    releaseYear: 0
                                }
                                return alternativeMovie;
                            }
                        })
                    }
                },
                resolve: {
                    pi: async () => {
                        return 3.14;
                    }, 
                    caption: () => 'hello world', 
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
