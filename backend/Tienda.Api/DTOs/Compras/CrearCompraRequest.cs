namespace Tienda.Api.DTOs.Compras
{
    public class CrearCompraRequest
    {
        public int UsuarioId { get; set; }
        public List<ItemCompraDto> Items { get; set; } = new();
    }

    public class ItemCompraDto
    {
        public int ProductoId { get; set; }
        public int Cantidad { get; set; }
    }
}
