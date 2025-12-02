export interface Usuario {
  id: number;
  nombres: string;
  apellidos: string;
  telefono: string;
  correo: string;
  departamento: string;
  ciudad: string;
  tipoCalle: string;
  numero1: string;
  numero2: string;
  complemento: string;
  codigoPostal: string;

  rol: string;
  esAdmin?: boolean; // usado en guards
}
