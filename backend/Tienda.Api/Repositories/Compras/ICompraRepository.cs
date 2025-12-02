using Tienda.Api.DTOs.Compras;

namespace Tienda.Api.Repositories.Compras
{
    public interface ICompraRepository
    {
        Task<int> CrearCompraAsync(int usuarioId, decimal total);
        Task CrearItemAsync(int compraId, int productoId, int cantidad, decimal precioUnitario);
        Task<IEnumerable<CompraResponse>> ObtenerComprasPorUsuarioAsync(int usuarioId);
    }
}
