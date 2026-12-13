import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = environment.apiUrl;
  private tokenKey = 'appPedidos_token';

  private readonly http = inject(HttpClient);

  login(usr_usuario: string, usr_clave: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/login`, { usr_usuario, usr_clave }).pipe(
      tap((resp) => {
        const token = resp?.token || resp?.data?.token;
        if (token) {
          localStorage.setItem(this.tokenKey, token);
        }
      }),
    );
  }

  getClientes(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/clientes`, {
      headers: this.authHeaders(),
    });
  }

  crearCliente(cliente: {
    cli_identificacion: string;
    cli_nombre: string;
    cli_telefono: string;
    cli_correo: string;
    cli_direccion: string;
    cli_pais: string;
    cli_ciudad: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/clientes`, cliente, {
      headers: this.authHeaders(),
    });
  }

  getProductos(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/productos`, {
      headers: this.authHeaders(),
    });
  }

  crearPedido(pedido: {
    cli_id: number;
    ped_observacion: string | null;
    detalles: { prod_id: number; det_cantidad: number }[];
  }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/pedidos`, pedido, {
      headers: this.authHeaders(),
    });
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
  }

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem(this.tokenKey) || '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
}
