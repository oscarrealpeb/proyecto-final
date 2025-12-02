import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {

  const auth = inject(AuthService);
  const router = inject(Router);

  // se obtiene el usuario del localStorage
  const usuario = auth.obtenerUsuario();

  // 1. Sin usuario, redirigir al login
  if (!usuario) {
    router.navigate(['/login'], {
      queryParams: { redirect: state.url }
    });
    return false;
  }

  // 2. Validar rol real (NO esAdmin)
  if (usuario.rol !== 'Admin') {
    router.navigate(['/']);
    return false;
  }

  // 3. Permitir acceso
  return true;
};
