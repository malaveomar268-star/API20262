import { CommonModule } from '@angular/common';
import type { HttpErrorResponse } from '@angular/common/http';
import type { OnInit } from '@angular/core';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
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
  IonText,
  IonTitle,
  IonSpinner,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import type { ICliente } from '../../interfaces/interfaces';
import { ApiService } from '../../services/api';
import { ClientePage } from '../cliente/cliente.page';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    CommonModule,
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
    IonTitle,
    IonText,
    IonSpinner,
    IonToolbar,
  ],
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
})
export class ClientesPage implements OnInit {
  private apiService = inject(ApiService);
  private router = inject(Router);
  private changeDetector = inject(ChangeDetectorRef);
  private modalController = inject(ModalController);

  clientes: ICliente[] = [];
  total = 0;
  cargando = false;
  mensaje = '';

  ngOnInit(): void {
    this.listarClientes();
  }

  listarClientes(): void {
    this.cargando = true;
    this.mensaje = '';

    this.apiService.getClientes().subscribe({
      next: (respuesta) => {
        const clientes = respuesta?.data ?? respuesta;
        if (!Array.isArray(clientes)) {
          this.clientes = [];
          this.total = 0;
          this.mensaje = 'La respuesta del servidor no tiene un formato válido.';
        } else {
          this.clientes = clientes;
          this.total = Number(respuesta?.total ?? clientes.length);
        }
        this.cargando = false;
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        console.error('Error al consultar clientes:', error);
        this.mensaje = error.error?.message || 'Error al cargar los clientes';
        this.changeDetector.markForCheck();
        if (error.status === 401) {
          void this.router.navigateByUrl('/login');
        }
      },
    });
  }

  cerrarSesion(): void {
    this.apiService.logout();
    void this.router.navigateByUrl('/login');
  }

  async abrirModalCliente(): Promise<void> {
    const modal = await this.modalController.create({
      component: ClientePage,
      componentProps: { titulo: 'Agregar cliente' },
      breakpoints: [0, 0.9],
      initialBreakpoint: 0.9,
    });
    await modal.present();
    const { data } = await modal.onDidDismiss<{ creado?: boolean }>();
    if (data?.creado) {
      this.listarClientes();
    }
  }
}
