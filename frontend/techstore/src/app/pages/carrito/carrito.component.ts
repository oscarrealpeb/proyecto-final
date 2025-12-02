import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { CarritoService, ItemCarrito } from '../../core/services/carrito.service';
import { CompraService } from '../../core/services/compra.service';
import { Router } from '@angular/router';
import { NavbarComponent } from "../../shared/components/navbar/navbar.component";
import { FooterComponent } from "../../shared/components/footer/footer.component";

@Component({
  selector: 'app-carrito',
  standalone: true,
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css'],
  providers: [MessageService],
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    ToastModule,
    NavbarComponent,
    FooterComponent
]
})
export class CarritoComponent implements OnInit {

  carrito: ItemCarrito[] = [];
  total = 0;

  constructor(
    private carritoService: CarritoService,
    private message: MessageService,     
    private compraService: CompraService,
    private router: Router
  ) { }

  ngOnInit() {
    this.cargar();
  }

  // ========================
  // CARGAR CARRITO
  // ========================
  cargar() {
    this.carrito = this.carritoService.getCarrito();
    this.total = this.carritoService.calcularTotal();
  }

  // ========================
  // AUMENTAR CANTIDAD
  // ========================
  aumentar(item: ItemCarrito) {
    this.carritoService.aumentarCantidad(item);
    this.cargar();
  }

  // ========================
  // DISMINUIR CANTIDAD
  // ========================
  disminuir(item: ItemCarrito) {
    this.carritoService.disminuirCantidad(item);
    this.cargar();
  }

  // ========================
  // ELIMINAR PRODUCTO
  // ========================
  eliminar(id: number) {
    this.carritoService.eliminarProducto(id);
    this.cargar();
  }


  // ========================
  // VACIAR CARRITO
  // ========================
  vaciarCarrito() {

    this.carritoService.vaciarCarrito();
    this.cargar();

    this.message.add({
      severity: 'info',
      summary: 'Carrito vacío',
      detail: 'Se eliminaron todos los productos del carrito.',
      life: 1800
    });
  }

  // ========================
  // FINALIZAR COMPRA
  // ========================
  finalizarCompra() {
    if (this.carrito.length === 0) return;

    // 1. Verificar si el usuario está logeado
    const usuario = localStorage.getItem('usuario');
    if (!usuario) {

      this.message.add({
        severity: 'warn',
        summary: 'Inicia sesión',
        detail: 'Debes iniciar sesión para finalizar la compra',
        life: 1000
      });

      setTimeout(() => {
        this.router.navigate(['/login'], { queryParams: { redirect: 'carrito' } });
      }, 1000);  //

      return;

     
    }

    const user = JSON.parse(usuario);

    // se arma el payload q espera la api
    const data = {
      usuarioId: user.id,
      items: this.carrito.map(item => ({
        productoId: item.id,
        cantidad: item.cantidad
      }))
    };

    // y ya se llama la api
    this.compraService.crearCompra(data).subscribe({
      next: () => {
        this.message.add({
          severity: 'success',
          summary: 'Compra realizada',
          detail: 'Tu compra fue procesada correctamente',
          life: 2000
        });

        this.carritoService.vaciarCarrito();
        this.cargar();
      },

      error: err => {
        console.log('ERROR REAL BACKEND:', err);
        const errorMsg = err.error?.error?.toString().toLowerCase() || '';

        if (errorMsg.includes('stock')) {
          this.message.add({
            severity: 'warn',
            summary: 'Stock insuficiente',
            detail: err.error.error,
            life: 2600
          });
        }
        else if (err.status === 0) {
          this.message.add({
            severity: 'error',
            summary: 'Sin conexión',
            detail: 'No se pudo contactar al servidor',
            life: 2600
          });
        }
        else {
          this.message.add({
            severity: 'error',
            summary: 'Error',
            detail: err.error?.error || 'No se pudo completar la compra',
            life: 2600
          });
        }
      }

    });
  }

}
