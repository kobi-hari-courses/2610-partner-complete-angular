# Module 08 - Routing

## Projects

| Project | Project Description |
| --- | --- |
| [fun-with-routing](./projects/fun-with-routing/) | Explores Angular routing, nested and lazy-loaded routes, guards, resolvers, and router resources |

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

### Nested routes and lazy-loaded route collections

We added **child routes** so that a page can contain its own navigation and router outlet. The account page has links to login, signup, and forgot-password pages, with a nested `<router-outlet />` for the selected page. Its route configuration is loaded with `loadChildren`:

```ts
{
  path: 'account',
  loadComponent: () => import('./pages/account/account'),
  loadChildren: () =>
    import('./pages/account/account.routes').then(m => m.AccountRoutes)
}
```

The child route collection redirects `/account` to `/account/login` and defines the three pages:

```ts
export const AccountRoutes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'forgot', component: Forgot }
];
```

The account template uses relative links such as `routerLink="signup"` and `routerLinkActive` to highlight the selected child route. The movies page also has a nested outlet: selecting a movie displays its details alongside the list. Its `:index` and `:index/edit` child routes produce URLs such as `/movies/0` and `/movies/0/edit`.

### Authentication and route guards

#### What is a guard?

A **route guard** lets us check a condition as part of navigation. For example, a `canActivate` guard can decide whether a user may enter a route. We applied an authentication guard to the home and movie-edit routes.

Our example uses a simple `AuthService` with an `isLoggedIn` signal and `login()` and `logout()` methods. This is simulated login state, not a real authentication backend. The login page and the root navigation can change that state.

#### Functional guards and injection

We wrote the guard as a function rather than a class. Angular calls functional guards in an **injection context**, so the function can use `inject()` to access services. A guard can return a boolean:

```ts
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  return authService.isLoggedIn();
};
```

Returning `true` allows navigation; returning `false` cancels it. But cancellation alone does not tell a logged-out user what to do next.

#### Redirecting instead of cancelling

Instead of returning `false`, the guard can return a **URL tree** for an alternative route. The router then redirects the user to the login page:

```ts
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) return true;
  return router.createUrlTree(['/account', 'login']);
};
```

#### Returning to the original destination

To complete the flow, our final guard saves the requested URL from `state.url`. When the user is logged out, it converts the login signal to an observable and subscribes to the first successful login. It then navigates back to the original URL:

```ts
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const targetUrl = state.url;
  const router = inject(Router);
  const isLoggedIn = authService.isLoggedIn();
  if (isLoggedIn) return true;

  const utlTree = router.createUrlTree(['/account', 'login']);
  const isLoggedIn$ = toObservable(authService.isLoggedIn).pipe(
    filter(isLoggedIn => isLoggedIn),
    take(1)
  );

  isLoggedIn$.subscribe(() => {
    router.navigateByUrl(targetUrl);
  });

  return utlTree;
};
```

### Resolving route data

We used **route resolvers** to prepare data before a route is activated. Initially, the movie-details route used `movieResolver` to read the movie index from the route, wait to simulate loading, and return the movie from `MoviesService`. With component input binding enabled, resolved values can be supplied directly to matching component inputs.

The current route still resolves `pi` and `caption`, which bind to the corresponding inputs on `MovieDetails`:

```ts
resolve: {
  pi: async () => 3.14,
  caption: () => 'hello world'
}
```

The movie resolver remains in the project as an example, but the route now loads the movie using a router resource instead.

### Reading router navigation state

The router exposes navigation state through signals that components can read. We used its `currentNavigation` signal to detect when navigation is in progress; it becomes `null` when the router is no longer navigating.

The movies list derives a signal from `currentNavigation`:

```ts
readonly router = inject(Router);
readonly currentNavigation = this.router.currentNavigation;
readonly isCurrentNavigationNull = computed(() => this.currentNavigation() === null);
```

Its template uses that state to show a progress indicator during navigation:

```html
@if (!isCurrentNavigationNull()) {
  <div class="please-wait">
    <p>Please wait, loading movie details...</p>
  </div>
}
```

This reads the router's general navigation state, rather than a loading flag specific to the movie resource.

### Router resources

We enabled router resources alongside component input binding:

```ts
provideRouter(routes, withComponentInputBinding(), withRouterResources())
```

The movie-details route defines `double` and `movie` resources. Their values bind to the matching component inputs. A major advantage of router resources is that their parameters can depend on both **routing signals** from the router context and **external signals** from elsewhere in the application.

Here, `index` is computed from `routerCtx.params()`, so it reacts to changes in the route parameter. The `movie` resource also depends on the authentication service's `isLoggedIn` signal:

```ts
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
      params: () => ({ index: index(), isLoggedIn: isLoggedIn() }),
      loader: async x => {
        await new Promise(resolve => setTimeout(resolve, 2000));
        const movie = moviesService.movies()[x.params.index];
        if (x.params.isLoggedIn) return movie;

        return {
          title: '**********',
          description: '**********',
          director: '**********',
          releaseYear: 0
        };
      }
    })
  };
}
```

When the route index changes, the resources load for the new index. But a route change is not the only trigger: logging in or out changes the external `isLoggedIn` signal, so the `movie` resource loads again and its updated value is passed to the component input even without navigating. This example shows masked movie details when logged out and the actual details when logged in.

The signup, forgot-password, and movie-edit pages are placeholders.