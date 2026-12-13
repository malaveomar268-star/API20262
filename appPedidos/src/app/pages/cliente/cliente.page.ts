import { CommonModule } from '@angular/common';
import type { HttpErrorResponse } from '@angular/common/http';
import type { OnInit } from '@angular/core';
import { ChangeDetectorRef, Component, inject, Input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import type { FormGroup } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';

import { ApiService } from '../../services/api';

@Component({
  selector: 'app-cliente',
  standalone: true,
  templateUrl: './cliente.page.html',
  styleUrls: ['./cliente.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,
    IonIcon,
    IonToolbar,
    IonTitle,
    IonButton,
    IonButtons,
    IonText,
    IonItem,
    IonLabel,
    IonInput,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonSpinner,
  ],
})
export class ClientePage implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly modalController = inject(ModalController);
  private readonly fb = inject(FormBuilder);
  private readonly changeDetector = inject(ChangeDetectorRef);

  clienteForm!: FormGroup;
  @Input() titulo = 'Agregar cliente';
  guardando = false;
  mensaje = '';

  ngOnInit(): void {
    this.clienteForm = this.fb.group({
      cli_identificacion: ['', Validators.required],
      cli_nombre: ['', Validators.required],
      cli_telefono: ['', [Validators.required, Validators.pattern('^[0-9]{7,10}$')]],
      cli_correo: ['', [Validators.required, Validators.email]],
      cli_direccion: ['', Validators.required],
      cli_pais: ['', Validators.required],
      cli_ciudad: ['', Validators.required],
    });
  }

  isInvalid(campo: string): boolean {
    const control = this.clienteForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(campo: string): string {
    const control = this.clienteForm.get(campo);
    if (control?.hasError('required')) {
      return 'Este campo es obligatorio.';
    }
    if (campo === 'cli_correo' && control?.hasError('email')) {
      return 'Ingrese un correo válido.';
    }
    if (campo === 'cli_telefono' && control?.hasError('pattern')) {
      return 'Ingrese un número de teléfono válido (7 a 10 dígitos).';
    }
    return '';
  }

  registrarCliente(): void {
    this.mensaje = '';
    if (this.clienteForm.invalid) {
      this.clienteForm.markAllAsTouched();
      return;
    }

    this.guardando = true;
    this.apiService.crearCliente(this.clienteForm.getRawValue()).subscribe({
      next: () => {
        this.guardando = false;
        this.changeDetector.markForCheck();
        void this.modalController.dismiss({ creado: true }, 'confirm');
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;
        this.mensaje = error.error?.message || 'No se pudo registrar el cliente.';
        this.changeDetector.markForCheck();
      },
    });
  }

  fun_cancelar(): void {
    void this.modalController.dismiss();
  }
}
