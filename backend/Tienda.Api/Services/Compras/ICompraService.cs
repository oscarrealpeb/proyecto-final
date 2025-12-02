using Tienda.Api.DTOs.Compras;

namespace Tienda.Api.Services.Compras
{
    public interface ICompraService
    {
        Task CrearCompraAsync(CrearCompraRequest request);
        Task<IEnumerable<CompraResponse>> ObtenerComprasPorUsuarioAsync(int usuarioId);
    }
}
