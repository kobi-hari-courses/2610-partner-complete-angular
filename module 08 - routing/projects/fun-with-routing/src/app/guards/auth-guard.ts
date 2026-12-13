import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, take } from 'rxjs';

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
