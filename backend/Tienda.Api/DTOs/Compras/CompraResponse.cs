namespace Tienda.Api.DTOs.Compras
{
    public class CompraResponse
    {
        public int CompraId { get; set; }
        public int UsuarioId { get; set; }
        public decimal Total { get; set; }
        public List<ItemCompraDetalle> Items { get; set; } = new();
    }

    public class ItemCompraDetalle
    {
        public int ProductoId { get; set; }
        public string NombreProducto { get; set; } = "Producto eliminado";
        public int Cantidad { get; set; }
        public decimal PrecioUnitario { get; set; }
    }
}
