import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { ModalController } from '@ionic/angular';
import { of } from 'rxjs';

import { ApiService } from '../../services/api';

import { ClientePage } from './cliente.page';

describe('ClientePage', () => {
  let component: ClientePage;
  let fixture: ComponentFixture<ClientePage>;
  let clienteGuardado = false;
  let modalCerrado = false;

  beforeEach(() => {
    clienteGuardado = false;
    modalCerrado = false;
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ApiService,
          useValue: {
            crearCliente: () => {
              clienteGuardado = true;
              return of({ data: { cli_id: 1 } });
            },
          },
        },
        {
          provide: ModalController,
          useValue: {
            dismiss: async () => {
              modalCerrado = true;
            },
          },
        },
      ],
    });
    fixture = TestBed.createComponent(ClientePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Cancelar');
  });

  it('creates a client and closes the modal after a successful response', () => {
    component.clienteForm.setValue({
      cli_identificacion: '0000000000',
      cli_nombre: 'Cliente de prueba',
      cli_telefono: '0999999999',
      cli_correo: 'cliente@example.com',
      cli_direccion: 'Dirección',
      cli_pais: 'Ecuador',
      cli_ciudad: 'Quito',
    });

    component.registrarCliente();

    expect(clienteGuardado).toBe(true);
    expect(modalCerrado).toBe(true);
    expect(component.guardando).toBe(false);
  });
});
