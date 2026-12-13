export interface LoginRequest {
  usuario: string;
  password: string;
}

export interface Permisos {
  ver: boolean;
  crear: boolean;
  editar: boolean;
  eliminar: boolean;
}

export interface Menu {
  id: number;
  nombre: string;
  url: string;
  icono: string;
  padre: number | null;
  orden: number;
  permisos: Permisos;
  hijos: Menu[];
}

export interface Usuario {
  id: number;
  usuario: string;
  nombre: string;
  telefono: string;
  correo: string;
  rol: string;
}

export interface LoginResponse {
  ok: boolean;
  mensaje: string;
  token: string;
  usuario: Usuario;
  menus: Menu[];
}

export interface ICliente {
  cli_id: number;
  cli_identificacion: string;
  cli_nombre: string;
  cli_telefono: string;
  cli_correo: string;
  cli_direccion: string;
  cli_pais: string;
  cli_ciudad: string;
  cli_activo: number;
  cli_fecha_creacion?: string;
}