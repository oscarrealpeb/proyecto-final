import { CanActivateFn, Router } from '@angular/router';

export const noAdminGuard: CanActivateFn = (route, state) => {
  const router = new Router();
  const usuarioStr = localStorage.getItem('usuario');

  if (!usuarioStr) return true;  // no logeado 

  const usuario = JSON.parse(usuarioStr);

  // SI ES ADMIN, Q NO VAYA A RUTAS DE CLIENTE
  if (usuario.rol === 'Admin') {
    router.navigate(['/admin']);
    return false;
  }

  return true;
};
