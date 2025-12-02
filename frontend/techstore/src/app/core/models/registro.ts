export interface Registro {
  nombres: string;
  apellidos: string;
  telefono: string;
  correo: string;

  departamento: string;
  ciudad: string;
  tipoCalle: string;
  numero1: string;
  numero2: string;
  complemento?: string;
  codigoPostal?: string;

  password: string;
}
