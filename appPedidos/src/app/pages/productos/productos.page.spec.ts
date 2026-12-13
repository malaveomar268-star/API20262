import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ApiService } from '../../services/api';
import { ProductosPage } from './productos.page';

describe('ProductosPage', () => {
  let component: ProductosPage;
  let fixture: ComponentFixture<ProductosPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ApiService,
          useValue: {
            getProductos: () => of({
              total: 1,
              data: [{
                prod_id: 1,
                prod_codigo: 'P001',
                prod_nombre: 'Producto de prueba',
                prod_descripcion: 'Descripción',
                prod_stock: 10,
                prod_stock_minimo: 2,
                prod_precio: 5,
                prod_activo: 1,
                prod_imagen: null,
              }],
            }),
            getClientes: () => of({
              total: 1,
              data: [{ cli_id: 1, cli_nombre: 'Cliente de prueba', cli_activo: 1 }],
            }),
            crearPedido: () => of({ data: { ped_numero: 'PED-2026-0001' } }),
          },
        },
      ],
    });
    fixture = TestBed.createComponent(ProductosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the products returned by the API', () => {
    expect(component.productos).toHaveLength(1);
    expect(component.productos[0].prod_codigo).toBe('P001');
  });

  it('adds products to the cart and calculates the estimated total', () => {
    const producto = component.productos[0];
    component.agregarAlCarrito(producto);
    component.agregarAlCarrito(producto);

    expect(component.cantidadTotalCarrito).toBe(2);
    expect(component.totalCarrito).toBe(10);
  });

  it('shows only the cart when the cart view is selected', () => {
    component.mostrarCarrito = true;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ion-searchbar')).toBeNull();
    expect(fixture.nativeElement.querySelector('.producto-card')).toBeNull();
    expect(fixture.nativeElement.querySelector('.carrito-card')).toBeTruthy();
  });
});
