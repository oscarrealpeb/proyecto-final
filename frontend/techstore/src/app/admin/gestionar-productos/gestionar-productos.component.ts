import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CascadeSelect } from 'primeng/cascadeselect';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Message } from 'primeng/message';
import { ProductoService } from '../../core/services/producto.service';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { Textarea, TextareaModule } from 'primeng/textarea';
import { InputNumber } from "primeng/inputnumber";

@Component({
  selector: 'app-gestionar-productos',
  standalone: true,
  templateUrl: './gestionar-productos.component.html',
  styleUrls: ['./gestionar-productos.component.css'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    Message,
    InputTextModule,
    InputMaskModule,
    TextareaModule,
    // PrimeNG
    CascadeSelect,
    TableModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    InputNumber
],
  providers: [MessageService, ConfirmationService]
})
export class GestionarProductosComponent implements OnInit {

  // ================================
  // LISTA DE PRODUCTOS
  // ================================
  productos: any[] = [];
  productosFiltrados: any[] = [];

  // ================================
  // FILTROS
  // ================================
  filtro: string = '';
  categoriaFiltro: any = null;   // SOLO para filtrar
  categoriaModal: any = null;    // SOLO para crear/editar


  // ================================
  // CATEGORÍAS
  // ================================
  categoriasCascada: any[] = [];
  categoriaInvalida = false;

  // ================================
  // MODAL
  // ================================
  modalVisible = false;
  editando = false;
  productoEditando: any = null;
  inputsListos = true;


  // ================================
  // FORMULARIO
  // ================================
  form!: FormGroup;

  // ================================
  // IMAGEN
  // ================================
  previewUrl: string | null = null;
  estadoImagen: 'vacio' | 'invalida' | 'no-encontrada' | 'ok' = 'vacio';

  constructor(
    private fb: FormBuilder,
    private productoService: ProductoService,
    private messageService: MessageService,
    private confirm: ConfirmationService
  ) { }

  // ================================
  // INIT
  // ================================
  ngOnInit(): void {
    this.crearFormulario();
    this.cargarCategorias();
    this.cargarProductos();
  }

  // ================================
  // FORMULARIO
  // ================================
  crearFormulario() {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      precio: [null, [Validators.required, Validators.min(1000)]],
      stock: [null, [Validators.required, Validators.min(0)]],
      imagenPrincipal: ['', Validators.required],
      detalles: ['', Validators.required],
      categoria: ['', Validators.required],
      subcategoria: ['', Validators.required]
    });

    this.form.get('imagenPrincipal')?.valueChanges.subscribe(url => {
      if (!url || !url.trim()) {
        this.estadoImagen = 'vacio';
        this.previewUrl = null;
        return;
      }

      this.validarImagen(url);

    });
  }

  campoInvalido(campo: string) {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  // ================================
  // VALIDAR URL DE IMAGEN
  // ================================
  validarImagen(url: string) {
    if (!url || !url.trim()) {
      this.estadoImagen = 'vacio';
      this.previewUrl = null;
      return;
    }

    try {
      new URL(url);
    } catch {
      this.estadoImagen = 'invalida';
      this.previewUrl = null;
      return;
    }

    const img = new Image();
    img.src = url;

    img.onload = () => {
      this.estadoImagen = 'ok';   // <--- IMPORTANTE
      this.previewUrl = url;
    };

    img.onerror = () => {
      this.estadoImagen = 'no-encontrada';
      this.previewUrl = null;
    };
  }

  // ================================
  // CATEGORÍAS
  // ================================
  cargarCategorias() {
    this.categoriasCascada = [
      {
        name: 'Celulares',
        value: 'cat-celulares',
        subs: [
          { name: 'iPhone', parent: 'Celulares' },
          { name: 'Samsung', parent: 'Celulares' },
          { name: 'Xiaomi', parent: 'Celulares' },
          { name: 'Huawei', parent: 'Celulares' }
        ]
      },
      {
        name: 'Computadores',
        value: 'cat-computadores',
        subs: [
          { name: 'Laptops', parent: 'Computadores' },
          { name: 'All-in-One', parent: 'Computadores' },
          { name: 'PC de escritorio', parent: 'Computadores' }
        ]
      },
      {
        name: 'Audio',
        value: 'cat-audio',
        subs: [
          { name: 'Audífonos inalámbricos', parent: 'Audio' },
          { name: 'Audífonos cableados', parent: 'Audio' },
          { name: 'Parlantes Bluetooth', parent: 'Audio' }
        ]
      },
      {
        name: 'Accesorios',
        value: 'cat-accesorios',
        subs: [
          { name: 'Mouse', parent: 'Accesorios' },
          { name: 'USB', parent: 'Accesorios' },
          { name: 'Cargadores', parent: 'Accesorios' }
        ]
      }
    ];
  }
  


  // ================================
  // CARGAR PRODUCTOS
  // ================================
  cargarProductos() {
    this.productoService.getProductos().subscribe({
      next: (data) => {
        this.productos = data;
        this.productosFiltrados = [...this.productos];

        this.categoriaFiltro = null;
        this.filtro = '';
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los productos'
        });
      }
    });
  }

  // ================================
  // FILTRAR POR TEXTO
  // ================================
  filtrarTabla() {
    const f = this.filtro.toLowerCase();
    this.productosFiltrados = this.productos.filter(p =>
      p.nombre.toLowerCase().includes(f)
    );
  }

  // ================================
  // FILTRAR POR CASCADE
  // ================================
  filtrarPorCascada() {
    if (!this.categoriaFiltro) {
      this.productosFiltrados = [...this.productos];
      return;
    }

    const categoria = this.categoriaFiltro.name;
    const sub = this.categoriaFiltro.subs ? null : this.categoriaFiltro.name;

    this.productosFiltrados = this.productos.filter(p => {
      if (sub) {
        return p.subcategoria === sub;
      }
      return p.categoria === categoria;
    });
  }


  onCategoriaChange(ev: any) {
    const value = ev.value;

    if (!value) {
      this.categoriaInvalida = true;
      this.form.patchValue({ categoria: '', subcategoria: '' });
      return;
    }

    // Si se selecciona CATEGORÍA (tiene hijos)
    if (value.subs) {
      this.form.patchValue({
        categoria: value.name,
        subcategoria: ''
      });
      this.categoriaInvalida = true;
      return;
    }

    // Si se selecciona SUBCATEGORÍA
    this.form.patchValue({
      subcategoria: value.name,
      categoria: value.parent   // <==== AQUÍ ESTÁ EL FIX REAL
    });

    this.categoriaInvalida = false;
  }

  // ================================
  // MODALES
  // ================================
  abrirModalCrear() {
    this.inputsListos = false;        // reset interno de PrimeNG
    this.modalVisible = true;
    this.editando = false;
    this.productoEditando = null;

    // 1. Espera a que el modal se muestre
    setTimeout(() => {
      this.inputsListos = true;       // 2. Reconstruir InputNumber

      // 3. AHORA sí hacer reset del formulario
      setTimeout(() => {
        this.form.reset();
        this.estadoImagen = 'vacio';
        this.previewUrl = null;
        this.categoriaModal = null;
      });
    });
  }
  



  abrirModalEditar(prod: any) {
    this.modalVisible = true;
    this.editando = true;
    this.productoEditando = prod;

    this.form.patchValue({
      nombre: prod.nombre,
      precio: prod.precio,
      stock: prod.stock,
      imagenPrincipal: prod.imagenPrincipal,
      detalles: prod.detalles || '',
      categoria: prod.categoria,
      subcategoria: prod.subcategoria
    });

    this.previewUrl = prod.imagenPrincipal;
    this.estadoImagen = 'ok';

    // === RECONSTRUIR LA OPCIÓN EXACTA QUE PRIME NG NECESITA ===
    const categoria = this.categoriasCascada.find(c => c.name === prod.categoria);

    if (categoria) {
      const sub = categoria.subs.find((s:any) => s.name === prod.subcategoria);
      this.categoriaModal = sub || null; // OJO: es el sub, NO el padre
    }
  }

  cerrarModal() {
    this.form.reset();
    this.previewUrl = null;
    this.estadoImagen = 'vacio';
    this.categoriaModal = null;
    this.categoriaInvalida = false;

    // Forzar recrear los inputNumber
    this.inputsListos = false;
    setTimeout(() => this.inputsListos = true);
  }
  

  // ================================
  // GUARDAR PRODUCTO
  // ================================
  guardarProducto() {
    if (this.form.invalid || this.estadoImagen !== 'ok') {
      this.form.markAllAsTouched();
      return;
    }

    const data = {
      nombre: this.form.value.nombre,
      precio: this.form.value.precio,
      stock: this.form.value.stock,
      detalles: this.form.value.detalles,
      imagenPrincipal: this.previewUrl ?? undefined,
      categoria: this.form.value.categoria,
      subcategoria: this.form.value.subcategoria
    };

    if (this.editando) {
      this.productoService.editarProducto(this.productoEditando.id, data)
        .subscribe(() => {
          this.messageService.add({
            severity: 'success',
            summary: 'Actualizado',
            detail: 'Producto actualizado correctamente'
          });

          this.modalVisible = false;
          this.cargarProductos();
        });

    } else {
      this.productoService.crearProducto(data)
        .subscribe(() => {
          this.messageService.add({
            severity: 'success',
            summary: 'Creado',
            detail: 'Producto agregado correctamente'
          });

          this.modalVisible = false;
          this.cargarProductos();
        });
    }
  }

  // ================================
  // ELIMINAR
  // ================================
  confirmarEliminar(prod: any) {
    this.confirm.confirm({
      message: `¿Eliminar el producto "${prod.nombre}"?`,
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.productoService.eliminarProducto(prod.id)
          .subscribe(() => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'Producto eliminado'
            });
            this.cargarProductos();
          });
      }
    });
  }

  
}
