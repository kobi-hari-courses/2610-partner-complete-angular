import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Account } from './pages/account/account';
import { MoviesList } from './pages/movies-list/movies-list';
import { ABC } from './tokens/abc.token';

export const routes: Routes = [
    {path: '', redirectTo: 'home', pathMatch: 'full'},
    { path: 'home', component: Home, 
        providers: [
            { provide: ABC, useValue: 'home abc' }
        ]
     }, 
    { path: 'account', component: Account }, 
    { path: 'movies', component: MoviesList }

];
