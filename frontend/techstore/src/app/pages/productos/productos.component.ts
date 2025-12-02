import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../core/services/producto.service';
import { CarritoService } from '../../core/services/carrito.service';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CascadeSelectModule } from 'primeng/cascadeselect';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';

import { ActivatedRoute } from '@angular/router';
import { NavbarComponent } from "../../shared/components/navbar/navbar.component";
import { FooterComponent } from "../../shared/components/footer/footer.component";

@Component({
  selector: 'app-productos',
  standalone: true,
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.css'],
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    CascadeSelectModule,
    DialogModule,
    ToastModule,
    InputTextModule,
    NavbarComponent,
    FooterComponent
],
  providers: [MessageService]
})
export class ProductosComponent implements OnInit {

  productos: any[] = [];
  productosFiltrados: any[] = [];

  filtro: string = '';
  categoriaFiltro: any = null;

  categoriasCascada: any[] = [];

  // Dialog de detalle
  verDetalleVisible = false;
  productoSeleccionado: any = null;
  buscarDesdeHome: string | null = null;


  constructor(
    private productoService: ProductoService,
    private carritoService: CarritoService,
    private msg: MessageService,
    private route: ActivatedRoute         
  ) { }

  ngOnInit() {

    this.cargarCategorias();
    this.cargarProductos();

    this.route.queryParams.subscribe(params => {

      const cat = params['categoria'];
      const sub = params['subcategoria'];
      const buscar = params['buscar'];

      if (cat && sub) {
        this.seleccionarDesdeURL(cat, sub);
        return;
      }

      if (buscar) {
        this.buscarDesdeHome = buscar;   // <—
        return;
      }

      this.categoriaFiltro = null;
      this.filtro = '';
    });

  }



  cargarCategorias() {
    this.categoriasCascada = [
      {
        name: 'Celulares',
        subs: [
          { name: 'iPhone', parent: 'Celulares' },
          { name: 'Samsung', parent: 'Celulares' },
          { name: 'Xiaomi', parent: 'Celulares' },
          { name: 'Huawei', parent: 'Celulares' }
        ]
      },
      {
        name: 'Computadores',
        subs: [
          { name: 'Laptops', parent: 'Computadores' },
          { name: 'All-in-One', parent: 'Computadores' },
          { name: 'PC de escritorio', parent: 'Computadores' }
        ]
      },
      {
        name: 'Audio',
        subs: [
          { name: 'Audífonos inalámbricos', parent: 'Audio' },
          { name: 'Audífonos cableados', parent: 'Audio' },
          { name: 'Parlantes Bluetooth', parent: 'Audio' }
        ]
      },
      {
        name: 'Accesorios',
        subs: [
          { name: 'Mouse', parent: 'Accesorios' },
          { name: 'USB', parent: 'Accesorios' },
          { name: 'Cargadores', parent: 'Accesorios' }
        ]
      }
    ];
  }
  


  aplicarFiltroPorQueryParams() {
    const params = this.route.snapshot.queryParams;

    const categoria = params['categoria'];
    const sub = params['subcategoria'];

    if (categoria && sub) {
      // Seleccionar el item correcto en el Cascade
      const categoriaObj = this.categoriasCascada.find(c => c.name === categoria);
      if (!categoriaObj) return;

      const subObj = categoriaObj.subs.find((s:any) => s.name === sub);
      if (!subObj) return;

      this.categoriaFiltro = subObj; // ← esto llena el cascadeselect

      // Ahora sí filtramos
      this.filtrarPorCascada();
    }
  }


  cargarProductos() {

    this.productoService.getProductos().subscribe(data => {

      this.productos = data;
      this.productosFiltrados = [...this.productos];

      const params = this.route.snapshot.queryParams;

      const vieneDeNavbar =
        params['categoria'] && params['subcategoria'];

      const vieneDeHome =
        params['buscar'] || this.buscarDesdeHome;

      // -----------------------------------------------------
      // 1. SI YA EXISTE UN FILTRO DE CASCADE, REAPLICAR
      // -----------------------------------------------------
      if (this.categoriaFiltro) {
        this.filtrarPorCascada();     // FIX REAL
        return;
      }

      // -----------------------------------------------------
      // 2. NO VIENE DE NADA, limpiar
      // -----------------------------------------------------
      if (!vieneDeNavbar && !vieneDeHome) {
        this.categoriaFiltro = null;
        this.filtro = '';
        return;
      }

      // -----------------------------------------------------
      // 3. VIENE DE NAVBAR
      // -----------------------------------------------------
      if (vieneDeNavbar) {
        this.aplicarFiltroPorQueryParams();
        return;
      }

      // -----------------------------------------------------
      // 4. VIENE DEL HOME
      // -----------------------------------------------------
      if (vieneDeHome) {
        this.filtro = vieneDeHome.toString();
        this.filtrarTabla();
        this.buscarDesdeHome = null;
        return;
      }

    });
  }

  // ----------------------------------
  // FILTRAR POR TEXTO
  // ----------------------------------
  filtrarTabla() {
    const texto = this.filtro.toLowerCase();

    this.productosFiltrados = this.productos.filter(p => {

      // 1. Filtro por nombre
      const coincideTexto = p.nombre.toLowerCase().includes(texto);

      // 2. Si no hay categoría seleccionada, solo filtra texto
      if (!this.categoriaFiltro) {
        return coincideTexto;
      }

      // 3. Si hay cascade activo, filtrar también por categoría/subcategoría
      const coincideCategoria =
        p.categoria === this.categoriaFiltro.parent &&
        p.subcategoria === this.categoriaFiltro.name;

      return coincideTexto && coincideCategoria;
    });

  }


  // ----------------------------------
  // FILTRAR POR CASCADESELECT
  // ----------------------------------
  filtrarPorCascada() {

    if (!this.categoriaFiltro) {
      this.filtrarTabla();  // filtra por texto si lo hubiera
      return;
    }

    const categoria = this.categoriaFiltro.parent;
    const sub = this.categoriaFiltro.name;

    this.productosFiltrados = this.productos.filter(p => {

      const coincideCategoria =
        p.categoria === categoria &&
        p.subcategoria === sub;

      const coincideTexto =
        this.filtro.trim() === '' ||
        p.nombre.toLowerCase().includes(this.filtro.toLowerCase());

      return coincideCategoria && coincideTexto;
    });

  }


  limpiarFiltros() {
    this.filtro = '';
    this.categoriaFiltro = null;
    this.productosFiltrados = [...this.productos];
  }


  // ----------------------------------
  // SELECCIONAR DESDE NAVBAR
  // ----------------------------------
  seleccionarDesdeURL(categoria: string, subcategoria: string) {

    // 1. Buscar la categoría
    const catObj = this.categoriasCascada.find(c => c.name === categoria);
    if (!catObj) return;

    // 2. Buscar la subcategoría correcta
    const subObj = catObj.subs.find((s:any) => s.name === subcategoria);
    if (!subObj) return;

    // 3. Seleccionar en el cascade
    this.categoriaFiltro = subObj;

    // 4. Filtrar tabla
    this.filtrarPorCascada();
  }

  // ----------------------------------
  agregarAlCarrito(prod: any) {

    const item = {
      id: prod.id,
      nombre: prod.nombre,
      precio: prod.precio,
      imagen: prod.imagenPrincipal,
      cantidad: 1                    
    };

    this.carritoService.agregar(item);

    this.msg.add({
      severity: 'success',
      summary: 'Agregado',
      detail: `${prod.nombre} añadido al carrito`
    });
  }


  verDetalle(prod: any) {
    this.productoSeleccionado = prod;
    this.verDetalleVisible = true;
  }
}
