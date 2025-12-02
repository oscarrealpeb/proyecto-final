export interface LoginRequest {
  correo: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  nombres: string;
  token: string;
  rol: string;
}


