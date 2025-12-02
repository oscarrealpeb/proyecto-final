import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CompraService {

    private apiUrl = 'http://localhost:5239';   // BASE correcta

    constructor(private http: HttpClient) { }

    // =====================================
    // CREAR COMPRA
    // =====================================
    crearCompra(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/compras`, data);
    }

    // =====================================
    // OBTENER COMPRAS POR USUARIO (ADMIN)
    // =====================================
    getComprasPorUsuario(id: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/compras/usuario/${id}`);
    }
}
