import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject } from 'rxjs';

import { Registro } from '../models/registro';
import { LoginRequest, LoginResponse } from '../models/login';
import { Usuario } from '../models/usuario';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:5239/api';

  // =======================================
  // BehaviorSubject, actualiza navbar, perfil, etc.
  // =======================================
  private usuarioSubject = new BehaviorSubject<Usuario | null>(this.obtenerUsuario());
  usuario$ = this.usuarioSubject.asObservable();

  constructor(private http: HttpClient) {}

  // =======================================
  // Registrar
  // =======================================
  register(request: Registro): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, request);
  }

  // =======================================
  // Login
  // =======================================
  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, request)
      .pipe(
        tap(resp => {

          if (resp.token) {
            // Guardar token
            localStorage.setItem('token', resp.token);

            // El backend envía rol, id, nombres, etc.
            const usuario: Usuario = {
              id: resp.id,
              nombres: resp.nombres,
              apellidos: '',
              telefono: '',
              correo: request.correo,
              departamento: '',
              ciudad: '',
              tipoCalle: '',
              numero1: '',
              numero2: '',
              complemento: '',
              codigoPostal: '',
              rol: resp.rol,
              esAdmin: resp.rol === 'Admin'   //DIRECTO DEL BACKEND
            };


            this.guardarUsuario(usuario);
            this.emitirCambioUsuario(usuario);
          }
        })
      );
  }


  // =======================================
  // Logout
  // =======================================
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.emitirCambioUsuario(null);
  }

  // =======================================
  // Token
  // =======================================
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  // =======================================
  // Perfil
  // =======================================
  getPerfil(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/auth/me`);
  }

  
  actualizarPerfil(data: Partial<Usuario>) {
    return this.http.put<any>(`${this.apiUrl}/auth/me`, data)
      .pipe(
        tap(resp => {

          // 1. Guardar token nuevo si viene
          if (resp.token) {
            localStorage.setItem('token', resp.token);
          }

          // 2. Obtener perfil actualizado desde la API
          this.getPerfil().subscribe(usuario => {
            this.guardarUsuario(usuario);
            this.emitirCambioUsuario(usuario);
          });

        })
      );
  }


  editarParcial(data: Partial<Usuario>): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/auth/me`, data)
      .pipe(
        tap(resp => {

          // Si backend manda token nuevo, guardarlo
          if (resp.token) {
            localStorage.setItem('token', resp.token);
          }

          // Siempre refrescar perfil desde la API
          this.getPerfil().subscribe(usuario => {
            this.guardarUsuario(usuario);
            this.emitirCambioUsuario(usuario);
          });

        })
      );
  }


  eliminarCuenta(): Observable<any> {
    return this.http.delete(`${this.apiUrl}/auth/me`);
  }

  // =======================================
  // LocalStorage
  // =======================================
  guardarUsuario(usuario: Usuario) {
    localStorage.setItem('usuario', JSON.stringify(usuario));
  }

  obtenerUsuario(): Usuario | null {
    const data = localStorage.getItem('usuario');
    if (!data) return null;

    try {
      return JSON.parse(data) as Usuario;
    } catch {
      return null;
    }
  }

  // =======================================
  // Emitir cambios globales
  // =======================================
  emitirCambioUsuario(usuario: Usuario | null) {
    this.usuarioSubject.next(usuario);
  }

  verifyPassword(password: string): Observable<{ valid: boolean }> {
    return this.http.post<{ valid: boolean }>(
      `${this.apiUrl}/auth/verify-password`,
      { password }
    );
  }


  getIdsUsuarios() {
    return this.http.get<number[]>(`${this.apiUrl}/auth/ids`);
  }
  
  


}
