# Module 08 - Routing

## Projects

| Project | Project Description |
| --- | --- |
| [fun-with-routing](./projects/fun-with-routing/) | Explores Angular routing, lazy-loaded pages, route parameters, and programmatic navigation |

## Summary

### Single-page applications and deep linking

We learned that a **single-page application (SPA)** can still have many pages. "Single-page" means the browser does not request and reload a new HTML page from the server for every navigation; the client-side application switches the displayed content. Each page should still have its own address, so users can bookmark, share, or directly open a particular location. This is **deep linking**.

### Defining routes and displaying the selected page

We started with a route table that **statically imported** each page component and assigned it to a route's `component` property. The initial *fun-with-routing* version mapped the home, account, and movies pages this way:

```ts
import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Account } from './pages/account/account';
import { MoviesList } from './pages/movies-list/movies-list';
import { ABC } from './tokens/abc.token';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    component: Home,
    providers: [{ provide: ABC, useValue: 'home abc' }]
  },
  { path: 'account', component: Account },
  { path: 'movies', component: MoviesList }
];
```

The root template provides navigation links and a **router outlet**, which is where Angular displays the component for the active route:

```html
<nav>
  <a routerLink="home" routerLinkActive="chosen">Home</a>
  <a routerLink="account" routerLinkActive="chosen">Account</a>
  <a routerLink="movies" routerLinkActive="chosen">Movies</a>
</nav>

<router-outlet />
```

We use **`routerLink` instead of `href`** for in-app navigation. The router updates the address and view without asking the browser to reload the entire application. **`routerLinkActive`** applies a class to a link while its route is active; here, the selected link receives the `chosen` class.

### Redirects and active-route matching

The empty-path route above redirects to `home`. Setting `pathMatch: 'full'` means the redirect applies only when the URL is exactly empty, rather than matching any URL that starts with an empty path.

We also used Angular's **`isActive`** function to check route status in code. Its match options let us choose whether paths, query parameters, matrix parameters, and fragments must match exactly or can be ignored/subset-matched. For example, to match only the exact path and ignore the other URL parts:

```ts
readonly isInMoviesList = isActive('/movies', this.router, {
  paths: 'exact',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored'
});
```

The result is a signal, so the template can read it as `isInMoviesList()`.

### Lazy loading route components

Only after setting up the routes this way did we introduce **lazy loading**. We removed the page components' TypeScript imports from the route file and replaced `component` with `loadComponent` and a dynamic `import()`. The later version of the route table also added the parameterized movie-details route:

```ts
export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home'),
    providers: [{ provide: ABC, useValue: 'home abc' }]
  },
  { path: 'account', loadComponent: () => import('./pages/account/account') },
  { path: 'movies', loadComponent: () => import('./pages/movies-list/movies-list') },
  { path: 'movies/:index', loadComponent: () => import('./pages/movie-details/movie-details') }
];
```

The difference matters: static TypeScript imports make the page components part of the importing module's bundle. Using `import()` allows the Angular builder to create separate JavaScript chunks, which the router loads dynamically the first time a user visits a route.

### Passing route parameters into component inputs

We enabled **component input binding** in the router configuration. This lets route parameters bind directly to inputs on the activated component:

```ts
provideRouter(routes, withComponentInputBinding())
```

The `movies/:index` route supplies the `index` parameter to `MovieDetails`. Router parameters arrive as strings, so the component uses an input transform to convert it to a number. The `alias` connects the route parameter name to the input:

```ts
readonly ordinalNumber = input.required({
  alias: 'index',
  transform: numberAttribute
});

readonly movie = computed(
  () => this.moviesService.movies()[this.ordinalNumber()]
);
```

### Navigating from code

For navigation triggered by application logic rather than a link, we injected the `Router` and called **`navigate`**. The movies list uses the selected movie's index to navigate to its detail route:

```ts
readonly router = inject(Router);

gotoMovie(index: number) {
  this.router.navigate(['movies', index]);
}
```