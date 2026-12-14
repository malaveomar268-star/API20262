import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCol, IonButton, IonIcon, IonRow, IonGrid } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.page.html',
  styleUrls: ['./principal.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonCol, IonButton, IonIcon, IonRow, IonGrid],
})
export class PrincipalPage {
  constructor(private router: Router) {}

  irClientes(): void {
    void this.router.navigate(['/clientes']);
  }

  irProductos(): void {
    void this.router.navigate(['/productos']);
  }

  irCatalogo(): void {
    void this.router.navigate(['/catalogo']);
  }
}