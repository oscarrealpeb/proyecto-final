import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Producto } from '../models/producto';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private apiUrl = 'http://localhost:5239/productos';

  constructor(private http: HttpClient) { }

  // ==========================
  //       GET ALL
  // ==========================
  getProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.apiUrl);
  }

  // ==========================
  //       GET BY ID
  // ==========================
  getProducto(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${id}`);
  }

  // ==========================
  //         CREATE
  // ==========================
  crearProducto(data: Partial<Producto>): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  // ==========================
  //          UPDATE
  // ==========================
  editarProducto(id: number, data: Partial<Producto>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  // ==========================
  //          DELETE
  // ==========================
  eliminarProducto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }


  // =====================================================
  //                ESTADÍSTICAS CORRECTAS
  // =====================================================
  getMasVendido() {
    return this.http.get<any>(`${this.apiUrl}/mas-vendido`);
  }

  getMenosVendido() {
    return this.http.get<any>(`${this.apiUrl}/menos-vendido`);
  }

  getMasStock() {
    return this.http.get<any>(`${this.apiUrl}/mas-stock`);
  }

  getMenosStock() {
    return this.http.get<any>(`${this.apiUrl}/menos-stock`);
  }

  getTotalStock() {
    return this.http.get<{ totalStock: number }>(`${this.apiUrl}/total-stock`);
  }

  
}
