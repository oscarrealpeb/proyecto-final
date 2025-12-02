import { Injectable } from '@angular/core';

export interface ItemCarrito {
  id: number;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class CarritoService {

  private carrito: ItemCarrito[] = [];

  constructor() {
    this.cargar();
  }

  // ======================
  // GET CARRITO
  // ======================
  getCarrito() {
    return this.carrito;
  }

  // ======================
  // GUARDAR Y CARGAR
  // ======================
  private guardar() {
    localStorage.setItem('carrito', JSON.stringify(this.carrito));
  }

  private cargar() {
    const data = localStorage.getItem('carrito');
    if (data) {
      this.carrito = JSON.parse(data);
    }
  }

  // ======================
  // AGREGAR PRODUCTO
  // ======================
  agregar(item: ItemCarrito) {
    const existe = this.carrito.find(p => p.id === item.id);

    if (existe) {
      existe.cantidad += item.cantidad;
    } else {
      this.carrito.push(item);
    }

    this.guardar();
  }

  // ======================
  // AUMENTAR CANTIDAD
  // ======================
  aumentarCantidad(item: ItemCarrito) {
    const existe = this.carrito.find(p => p.id === item.id);
    if (existe) {
      existe.cantidad++;
      this.guardar();
    }
  }

  // ======================
  // DISMINUIR CANTIDAD
  // ======================
  disminuirCantidad(item: ItemCarrito) {
    const existe = this.carrito.find(p => p.id === item.id);

    if (existe) {
      if (existe.cantidad > 1) {
        existe.cantidad--;
      } else {
        this.eliminarProducto(existe.id);
      }
      this.guardar();
    }
  }

  // ======================
  // ELIMINAR PRODUCTO
  // ======================
  eliminarProducto(id: number) {
    this.carrito = this.carrito.filter(p => p.id !== id);
    this.guardar();
  }

  // ======================
  // LIMPIAR CARRITO
  // ======================
  vaciarCarrito() {
    this.carrito = [];
    this.guardar();
  }

  // ======================
  // TOTAL A PAGAR
  // ======================
  calcularTotal(): number {
    return this.carrito.reduce(
      (acc, item) => acc + (item.precio * item.cantidad),
      0
    );
  }

}
