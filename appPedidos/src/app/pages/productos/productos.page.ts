import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api';
import { environment } from '../../../environments/environment';

interface Producto {
  prod_id: number;
  prod_codigo: string;
  prod_nombre: string;
  prod_descripcion: string | null;
  prod_stock: number;
  prod_stock_minimo: number;
  prod_precio: number;
  prod_activo: number | boolean;
  prod_imagen: string | null;
}

interface Cliente {
  cli_id: number;
  cli_nombre: string;
  cli_activo: number | boolean;
}

interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

@Component({
  selector: 'app-productos',
  templateUrl: './productos.page.html',
  styleUrls: ['./productos.page.scss'],
  imports: [
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTextarea,
    IonText,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
  ],
})
export class ProductosPage implements OnInit {
  productos: Producto[] = [];
  clientes: Cliente[] = [];
  carrito: ItemCarrito[] = [];
  buscando = '';
  cargando = false;
  cargandoClientes = false;
  enviandoPedido = false;
  mostrarCarrito = false;
  clienteSeleccionadoId: number | null = null;
  observacionPedido = '';
  errorMsg = '';
  errorClientes = '';
  errorPedido = '';
  mensajePedido = '';
  private readonly baseApiUrl = environment.apiUrl.replace(/\/api\/?$/, '');

  constructor(
    private apiService: ApiService,
    private router: Router,
    private changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarClientes();
  }

  cargarProductos(): void {
    this.cargando = true;
    this.errorMsg = '';

    this.apiService.getProductos().subscribe({
      next: (respuesta) => {
        const productos = respuesta?.data ?? respuesta;
        if (!Array.isArray(productos)) {
          this.errorMsg = 'La respuesta del servidor no tiene un formato válido.';
        } else {
          this.productos = productos.map((producto) => ({
            ...producto,
            prod_id: Number(producto.prod_id),
            prod_stock: Number(producto.prod_stock),
            prod_stock_minimo: Number(producto.prod_stock_minimo),
            prod_precio: Number(producto.prod_precio),
            prod_activo: Number(producto.prod_activo),
          }));
        }
        this.cargando = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.cargando = false;
        this.errorMsg = error?.error?.message || 'No se pudieron cargar los productos.';
        this.changeDetector.markForCheck();
        if (error.status === 401) {
          void this.router.navigate(['/login']);
        }
      },
    });
  }

  cargarClientes(): void {
    this.cargandoClientes = true;
    this.errorClientes = '';

    this.apiService.getClientes().subscribe({
      next: (respuesta) => {
        const clientes = respuesta?.data ?? respuesta;
        if (!Array.isArray(clientes)) {
          this.errorClientes = 'La respuesta de clientes no tiene un formato válido.';
        } else {
          this.clientes = clientes
            .map((cliente) => ({
              ...cliente,
              cli_id: Number(cliente.cli_id),
              cli_activo: Number(cliente.cli_activo),
            }))
            .filter((cliente) => cliente.cli_activo === 1);
        }
        this.cargandoClientes = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.cargandoClientes = false;
        this.errorClientes = error?.error?.message || 'No se pudieron cargar los clientes.';
        this.changeDetector.markForCheck();
        if (error.status === 401) {
          void this.router.navigate(['/login']);
        }
      },
    });
  }

  get productosFiltrados(): Producto[] {
    const busqueda = this.buscando.trim().toLocaleLowerCase();
    if (!busqueda) {
      return this.productos;
    }

    return this.productos.filter((producto) =>
      [
        producto.prod_codigo,
        producto.prod_nombre,
        producto.prod_descripcion ?? '',
      ].some((valor) => String(valor).toLocaleLowerCase().includes(busqueda)),
    );
  }

  imagenUrl(imagen: string | null): string {
    if (!imagen) {
      return '';
    }
    if (/^https?:\/\//i.test(imagen)) {
      return imagen;
    }
    return `${this.baseApiUrl}${imagen.startsWith('/') ? '' : '/'}${imagen}`;
  }

  stockBajo(producto: Producto): boolean {
    return Number(producto.prod_stock) <= Number(producto.prod_stock_minimo);
  }

  productoActivo(producto: Producto): boolean {
    return Number(producto.prod_activo) === 1;
  }

  get cantidadTotalCarrito(): number {
    return this.carrito.reduce((total, item) => total + item.cantidad, 0);
  }

  get totalCarrito(): number {
    return this.carrito.reduce(
      (total, item) => total + Number(item.producto.prod_precio) * item.cantidad,
      0,
    );
  }

  agregarAlCarrito(producto: Producto): void {
    this.errorPedido = '';
    this.mensajePedido = '';
    if (!this.productoActivo(producto) || Number(producto.prod_stock) <= 0) {
      this.errorPedido = 'Este producto no está disponible para la venta.';
      return;
    }

    const item = this.carrito.find(
      (actual) => actual.producto.prod_id === producto.prod_id,
    );
    if (item) {
      this.cambiarCantidad(item, 1);
      return;
    }

    this.carrito = [...this.carrito, { producto, cantidad: 1 }];
  }

  cambiarCantidad(item: ItemCarrito, cambio: number): void {
    this.errorPedido = '';
    const nuevaCantidad = item.cantidad + cambio;
    if (nuevaCantidad <= 0) {
      this.quitarDelCarrito(item);
      return;
    }
    if (nuevaCantidad > Number(item.producto.prod_stock)) {
      this.errorPedido = `Solo hay ${item.producto.prod_stock} unidades de ${item.producto.prod_nombre}.`;
      return;
    }

    this.carrito = this.carrito.map((actual) =>
      actual.producto.prod_id === item.producto.prod_id
        ? { ...actual, cantidad: nuevaCantidad }
        : actual,
    );
  }

  quitarDelCarrito(item: ItemCarrito): void {
    this.carrito = this.carrito.filter(
      (actual) => actual.producto.prod_id !== item.producto.prod_id,
    );
  }

  confirmarPedido(): void {
    if (this.enviandoPedido) {
      return;
    }

    this.errorPedido = '';
    this.mensajePedido = '';
    if (!this.clienteSeleccionadoId) {
      this.errorPedido = 'Selecciona el cliente para el pedido.';
      return;
    }
    if (this.carrito.length === 0) {
      this.errorPedido = 'Agrega al menos un producto al carrito.';
      return;
    }
    if (this.observacionPedido.length > 255) {
      this.errorPedido = 'La observación no puede superar 255 caracteres.';
      return;
    }

    this.enviandoPedido = true;
    this.apiService.crearPedido({
      cli_id: this.clienteSeleccionadoId,
      ped_observacion: this.observacionPedido.trim() || null,
      detalles: this.carrito.map(({ producto, cantidad }) => ({
        prod_id: producto.prod_id,
        det_cantidad: cantidad,
      })),
    }).subscribe({
      next: (respuesta) => {
        const numeroPedido = respuesta?.data?.ped_numero;
        this.mensajePedido = numeroPedido
          ? `Pedido ${numeroPedido} creado correctamente.`
          : 'Pedido creado correctamente.';
        this.carrito = [];
        this.clienteSeleccionadoId = null;
        this.observacionPedido = '';
        this.enviandoPedido = false;
        this.cargarProductos();
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.errorPedido = error?.error?.message || 'No se pudo crear el pedido.';
        this.enviandoPedido = false;
        this.changeDetector.markForCheck();
        if (error.status === 401) {
          void this.router.navigate(['/login']);
        }
      },
    });
  }
}
