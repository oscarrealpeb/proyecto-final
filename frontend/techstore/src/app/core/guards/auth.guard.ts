import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {

  const auth = inject(AuthService);
  const router = inject(Router);

  // Si no está logeado, redirigir al login
  if (!auth.isLoggedIn()) {
    router.navigate(['/login'], {
      queryParams: { redirect: state.url }
    });
    return false;
  }

  // solo permitir acceso si está logeado
  return true;
};
