export interface Producto {
  id?: number;
  nombre: string;
  precio: number;
  categoria: string;        
  subcategoria: string;     
  imagenPrincipal: string;
  detalles: string;         

  stock?: number;
  ventas?: number;      
}
