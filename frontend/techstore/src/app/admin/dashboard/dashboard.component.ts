import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { PaginatorModule } from 'primeng/paginator';

import { ProductoService } from '../../core/services/producto.service';
import { AuthService } from '../../core/services/auth.service';
import { CompraService } from '../../core/services/compra.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    DividerModule,
    ButtonModule,
    SelectModule,
    PaginatorModule
  ]
})
export class DashboardComponent implements OnInit {

  stats: any = {
    masVendido: null,
    menosVendido: null,
    masStock: null,
    menosStock: null,
    totalStock: 0,
    valorInventario: 0
  };

  usuarios: { label: string, value: number }[] = [];
  usuarioSeleccionado: number | null = null;
  buscaronCompras: boolean = false;

  compras: any[] = [];
  comprasPaginadas: any[] = [];

  constructor(
    private productoService: ProductoService,
    private authService: AuthService,
    private compraService: CompraService
  ) { }

  ngOnInit(): void {
    this.cargarEstadisticas();
    this.cargarIdsUsuarios();
  }

  // ============================
  // ESTADÍSTICAS
  // ============================
  cargarEstadisticas() {
    this.productoService.getMasVendido().subscribe(r => this.stats.masVendido = r);
    this.productoService.getMenosVendido().subscribe(r => this.stats.menosVendido = r);
    this.productoService.getMasStock().subscribe(r => this.stats.masStock = r);
    this.productoService.getMenosStock().subscribe(r => this.stats.menosStock = r);
    this.productoService.getTotalStock().subscribe(r => this.stats.totalStock = r.totalStock);
  }

  // ============================
  // IDS DE USUARIOS
  // ============================
  cargarIdsUsuarios() {
    this.authService.getIdsUsuarios().subscribe((ids: number[]) => {
      this.usuarios = ids
      .sort((a, b) => a - b)
      .map(id => ({
        label: "Usuario " + id,
        value: id
      }));
    });
  }
  

  // ============================
  // CARGAR COMPRAS
  // ============================
  consultarComprasUsuario() {
    if (!this.usuarioSeleccionado) return;

    // Ahora sí sabemos que el usuario seleccionó alguien
    this.buscaronCompras = true;

    this.compraService.getComprasPorUsuario(this.usuarioSeleccionado)
      .subscribe(data => {
        this.compras = data;
        this.comprasPaginadas = this.compras.slice(0, 4);
      });
  }
  
  

  cambiarPagina(event: any) {
    const start = event.first;
    const end = start + event.rows;
    this.comprasPaginadas = this.compras.slice(start, end);
    console.log("PÁGINA:", start, end, this.comprasPaginadas);

  }

}
