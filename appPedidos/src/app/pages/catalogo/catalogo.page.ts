import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonContent,
  IonFab,
  IonFabButton,
  IonGrid,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonRow,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
  cartOutline,
  cubeOutline,
  removeOutline,
  trashOutline,
} from 'ionicons/icons';
import { ApiService } from '../../services/api';

interface ProductoItem {
  prod_id: number;
  prod_codigo?: string;
  prod_nombre: string;
  prod_descripcion?: string;
  prod_stock?: number;
  prod_precio: number | string;
  prod_activo?: number;
  prod_imagen?: string | null;
}

interface ClienteItem {
  cli_id: number;
  cli_nombre: string;
  cli_identificacion?: string;
}

export interface ItemCarrito {
  prod_id: number;
  prod_codigo?: string;
  prod_nombre: string;
  precio: number;
  cantidad: number;
  subtotal: number;
  stock?: number;
}

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonSearchbar,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton,
    IonIcon,
    IonFab,
    IonFabButton,
    IonSpinner,
    IonText,
  ],
})
export class CatalogoPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  productos: ProductoItem[] = [];
  clientes: ClienteItem[] = [];
  cantidades: Record<number, number> = {};

  busqueda = '';
  cliIdSeleccionado: number | null = null;
  observacion = '';

  cargando = false;
  enviando = false;
  mensajeError = '';
  mensajeExito = '';

  constructor() {
    addIcons({
      cartOutline,
      cubeOutline,
      addOutline,
      removeOutline,
      trashOutline,
    });
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(mostrarSpinner = true): void {
    if (mostrarSpinner) {
      this.cargando = true;
    }
    this.mensajeError = '';

    this.api.getProductos().subscribe({
      next: (resp) => {
        const lista = Array.isArray(resp?.data) ? resp.data : [];
        this.productos = lista.filter(
          (p: ProductoItem) => p.prod_activo === undefined || Number(p.prod_activo) === 1
        );
        const nuevasCantidades: Record<number, number> = {};
        for (const prod of this.productos) {
          nuevasCantidades[prod.prod_id] = this.cantidades[prod.prod_id] ?? 0;
        }
        this.cantidades = nuevasCantidades;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeError = err?.error?.message || 'No se pudo cargar el catálogo de productos.';
        this.cdr.detectChanges();
      },
    });

    this.api.getClientes().subscribe({
      next: (resp) => {
        this.clientes = Array.isArray(resp?.data) ? resp.data : [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.clientes = [];
        this.cdr.detectChanges();
      },
    });
  }

  get productosFiltrados(): ProductoItem[] {
    const termino = this.busqueda.trim().toLowerCase();
    if (!termino) {
      return this.productos;
    }
    return this.productos.filter((p) => {
      const nombre = (p.prod_nombre || '').toLowerCase();
      const codigo = (p.prod_codigo || '').toLowerCase();
      const desc = (p.prod_descripcion || '').toLowerCase();
      return nombre.includes(termino) || codigo.includes(termino) || desc.includes(termino);
    });
  }

  cambiarCantidad(prodId: number, delta: number, stock?: number): void {
    const actual = this.cantidades[prodId] ?? 0;
    const siguiente = Math.max(0, actual + delta);
    if (typeof stock === 'number' && stock >= 0 && siguiente > stock) {
      return;
    }
    this.cantidades = {
      ...this.cantidades,
      [prodId]: siguiente,
    };
  }

  quitarDelCarrito(prodId: number): void {
    this.cantidades = {
      ...this.cantidades,
      [prodId]: 0,
    };
  }

  vaciarCarrito(): void {
    const reiniciadas: Record<number, number> = {};
    for (const prod of this.productos) {
      reiniciadas[prod.prod_id] = 0;
    }
    for (const key of Object.keys(this.cantidades)) {
      reiniciadas[Number(key)] = 0;
    }
    this.cantidades = reiniciadas;
  }

  desplazarACarrito(content: IonContent): void {
    void content.scrollToBottom(400);
  }

  get carrito(): ItemCarrito[] {
    const items: ItemCarrito[] = [];

    for (const [prodIdStr, cantRaw] of Object.entries(this.cantidades)) {
      const cantidad = Number(cantRaw);
      if (cantidad <= 0) {
        continue;
      }

      const prodId = Number(prodIdStr);
      const prod = this.productos.find((p) => p.prod_id === prodId);
      if (!prod) {
        continue;
      }

      const precio = Number(prod.prod_precio) || 0;
      items.push({
        prod_id: prod.prod_id,
        prod_codigo: prod.prod_codigo,
        prod_nombre: prod.prod_nombre,
        precio,
        cantidad,
        subtotal: precio * cantidad,
        stock: prod.prod_stock,
      });
    }

    return items;
  }

  get totalUnidadesCarrito(): number {
    return this.carrito.reduce((acum, item) => acum + item.cantidad, 0);
  }

  get detallesSeleccionados(): { prod_id: number; det_cantidad: number }[] {
    return this.carrito.map((item) => ({
      prod_id: item.prod_id,
      det_cantidad: item.cantidad,
    }));
  }

  get totalPedido(): number {
    return this.carrito.reduce((acum, item) => acum + item.subtotal, 0);
  }

  registrarPedido(): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (!this.cliIdSeleccionado) {
      this.mensajeError = 'Selecciona un cliente antes de registrar el pedido.';
      return;
    }

    const detalles = this.detallesSeleccionados;
    if (detalles.length === 0) {
      this.mensajeError = 'Agrega al menos un producto al carrito antes de registrar el pedido.';
      return;
    }

    this.enviando = true;
    const obsLimpia = this.observacion.trim();

    this.api
      .crearPedido({
        cli_id: Number(this.cliIdSeleccionado),
        ped_observacion: obsLimpia ? obsLimpia : null,
        detalles,
      })
      .pipe(
        finalize(() => {
          this.enviando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (resp) => {
          const numeroPedido = resp?.data?.ped_numero || '';
          this.mensajeExito = numeroPedido
            ? `Pedido ${numeroPedido} registrado correctamente.`
            : 'Pedido registrado correctamente.';
          this.observacion = '';
          this.vaciarCarrito();
          this.cdr.detectChanges();
          this.cargarDatos(false);
        },
        error: (err) => {
          this.mensajeError = err?.error?.message || 'Error al registrar el pedido.';
          this.cdr.detectChanges();
        },
      });
  }
}
