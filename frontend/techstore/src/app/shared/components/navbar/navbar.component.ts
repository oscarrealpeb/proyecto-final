import { Component, ViewChild, OnInit } from '@angular/core';
import { CarritoService } from '../../../core/services/carrito.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Drawer } from 'primeng/drawer';
import { Button } from 'primeng/button';

import { AuthService } from '../../../core/services/auth.service';
import { Usuario } from '../../../core/models/usuario';

import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';


@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    Menu,
    Drawer,
    Button,
    ToastModule,
    CommonModule
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  providers: [MessageService],
})
export class NavbarComponent implements OnInit {

  @ViewChild('perfilMenuRef') perfilMenuRef!: Menu;

  perfilMenu: MenuItem[] = [];
  drawerVisible = false;

  categorias: any[] = [
    { nombre: 'Celulares', subcategorias: ['iPhone', 'Samsung', 'Xiaomi', 'Huawei'] },
    { nombre: 'Computadores', subcategorias: ['Laptops', 'All-in-One', 'PC de escritorio'] },
    { nombre: 'Audio', subcategorias: ['Audífonos inalámbricos', 'Audífonos cableados', 'Parlantes Bluetooth'] },
    { nombre: 'Accesorios', subcategorias: ['Mouse', 'USB', 'Cargadores'] }
  ];

  categoriaAbiertaIndex: number | null = null;

  usuario: Usuario | null = null;

  // ============================
  //detectar ruta actual
  // ============================
  currentRoute: string = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private messageService: MessageService,
    private carritoService: CarritoService
  ) {

    // ============================
    //NUEVO: suscribirse a cambios de rutas
    // ============================
    this.router.events.subscribe(() => {
      this.currentRoute = this.router.url;
    });
  }

  // ============================
  //NUEVO: saber si estamos en '/' (Home)
  // ============================
  esHome(): boolean {
    return this.currentRoute === '/';
  }

  ngOnInit() {
    this.auth.usuario$.subscribe(usuario => {
      this.usuario = usuario;
      this.construirMenu();
    });

    this.usuario = this.auth.obtenerUsuario();
    this.construirMenu();
  }

  construirMenu() {
    if (!this.usuario) {
      this.perfilMenu = [
        { label: 'Iniciar sesión', icon: 'pi pi-sign-in', command: () => this.router.navigate(['/login']) },
        { label: 'Registrarse', icon: 'pi pi-user-plus', command: () => this.router.navigate(['/register']) }
      ];
    } else {
      this.perfilMenu = [
        { label: 'Configuración', icon: 'pi pi-cog', command: () => this.router.navigate(['/perfil']) },
        { separator: true },
        { label: 'Cerrar sesión', icon: 'pi pi-sign-out', command: () => this.cerrarSesion() }
      ];
    }
  }

  verTodos() {
    this.router.navigate(['/productos']);
    this.cerrarCategorias();
  }

  filtrarEnProductos(categoria: string, sub: string) {
    this.router.navigate(
      ['/productos'],
      { queryParams: { categoria, subcategoria: sub } }
    );
    this.cerrarCategorias();
  }

  get totalCarrito(): number {
    return this.carritoService.getCarrito()

      .reduce((acc, item) => acc + item.cantidad, 0);
  }

  abrirCategorias() { this.drawerVisible = true; }
  cerrarCategorias() { this.drawerVisible = false; }

  toggleCategoria(i: number) {
    this.categoriaAbiertaIndex = this.categoriaAbiertaIndex === i ? null : i;
  }

  cerrarSesion() {
    this.auth.logout();

    this.messageService.add({
      severity: 'success',
      summary: 'Sesión cerrada',
      detail: '¡Vuelve pronto!',
      life: 2000
    });

    //pequeño delay para permitir que usuario$ emita y navbar refresque
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 500);
  }
  
}
