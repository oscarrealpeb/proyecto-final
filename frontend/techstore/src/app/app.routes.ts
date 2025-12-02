import { Routes } from '@angular/router';

// Pages
import { HomeComponent } from './pages/home/home.component';
import { CarritoComponent } from './pages/carrito/carrito.component';
import { ProductosComponent } from './pages/productos/productos.component';

// Auth
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { PerfilComponent } from './auth/perfil/perfil.component';

// Admin
import { AdminHomeComponent } from './admin/admin-home/admin-home.component';
import { DashboardComponent } from './admin/dashboard/dashboard.component';
import { GestionarProductosComponent } from './admin/gestionar-productos/gestionar-productos.component';
import { ConfigAdminComponent } from './admin/config-admin/config-admin.component';

// Guards
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { noAdminGuard } from './core/guards/no-admin.guard';

export const routes: Routes = [

  /** ============================
   *  HOME (solo clientes)
   * ============================ */
  { path: '', component: HomeComponent, canActivate: [noAdminGuard] },

  /** Producto */
  { path: 'productos', component: ProductosComponent, canActivate: [noAdminGuard] },


  /** Carrito */
  { path: 'carrito', component: CarritoComponent, canActivate: [noAdminGuard] },

  /** Auth */
  { path: 'login', component: LoginComponent, canActivate: [noAdminGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [noAdminGuard] },
  { path: 'perfil', component: PerfilComponent, canActivate: [authGuard, noAdminGuard] },

  /** ============================
   *  ADMIN (solo administradores)
   * ============================ */
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      { path: '', component: AdminHomeComponent },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'gestionar-productos', component: GestionarProductosComponent },
      { path: 'config', component: ConfigAdminComponent }
    ]
  },

  /** ============================
   *  404 — redirección inteligente
   * ============================ */
  {
    path: '**',
    redirectTo: localStorage.getItem('usuario') &&
      JSON.parse(localStorage.getItem('usuario')!).rol === 'Admin'
      ? 'admin'
      : ''
  }
];
