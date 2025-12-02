namespace Tienda.Api.DTOs.Producto
{
    public class ProductoCreateRequest
    {
        public string Nombre { get; set; } = null!;
        public decimal Precio { get; set; }

        public string Categoria { get; set; } = null!;
        public string Subcategoria { get; set; } = null!;
        public string ImagenPrincipal { get; set; } = null!;
        public string Detalles { get; set; } = null!;
        public int? Stock { get; set; }
    }
}
