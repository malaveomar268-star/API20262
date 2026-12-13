import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { of } from 'rxjs';

import { ApiService } from '../../services/api';

import { ClientesPage } from './clientes.page';

describe('ClientesPage', () => {
  let component: ClientesPage;
  let fixture: ComponentFixture<ClientesPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ApiService,
          useValue: {
            getClientes: () =>
              of({
                total: 1,
                data: [
                  {
                    cli_id: 1,
                    cli_identificacion: '0000000000',
                    cli_nombre: 'Cliente de prueba',
                    cli_telefono: '0999999999',
                    cli_correo: 'cliente@example.com',
                    cli_direccion: 'Dirección',
                    cli_pais: 'Ecuador',
                    cli_ciudad: 'Quito',
                    cli_activo: 1,
                  },
                ],
              }),
            logout: () => undefined,
          },
        },
        {
          provide: ModalController,
          useValue: {
            create: async () => ({
              present: async () => undefined,
              onDidDismiss: async () => ({ data: null }),
            }),
          },
        },
      ],
    });
    fixture = TestBed.createComponent(ClientesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads clients from the API', () => {
    expect(component.clientes).toHaveLength(1);
    expect(component.total).toBe(1);
    expect(component.cargando).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Cliente de prueba');
  });
});
