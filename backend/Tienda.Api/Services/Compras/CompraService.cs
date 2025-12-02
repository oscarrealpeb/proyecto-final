using Tienda.Api.DTOs.Compras;
using Tienda.Api.Repositories.Productos;
using Tienda.Api.Repositories.Compras;
using Tienda.Api.Utils;

namespace Tienda.Api.Services.Compras
{
    public class CompraService : ICompraService
    {
        private readonly IProductoRepository _productoRepo;
        private readonly ICompraRepository _compraRepo;

        public CompraService(IProductoRepository productoRepo, ICompraRepository compraRepo)
        {
            _productoRepo = productoRepo;
            _compraRepo = compraRepo;
        }

        // ======================================================
        //  CREAR COMPRA
        // ======================================================
        public async Task CrearCompraAsync(CrearCompraRequest request)
        {
            decimal total = 0;

            foreach (var item in request.Items)
            {
                var producto = await _productoRepo.GetProductoAsync(item.ProductoId);
                if (producto == null)
                    throw new AppException("Producto no encontrado");

                if (producto.Stock < item.Cantidad)
                    throw new AppException($"Stock insuficiente para {producto.Nombre}");

                total += producto.Precio * item.Cantidad;
            }

            int compraId = await _compraRepo.CrearCompraAsync(request.UsuarioId, total);

            foreach (var item in request.Items)
            {
                var producto = await _productoRepo.GetProductoAsync(item.ProductoId);

                await _compraRepo.CrearItemAsync(
                    compraId,
                    item.ProductoId,
                    item.Cantidad,
                    producto!.Precio
                );

                await _productoRepo.RestarStockAsync(item.ProductoId, item.Cantidad);
            }
        }

        // ======================================================
        //  LISTA DE COMPRAS
        // ======================================================
        public async Task<IEnumerable<CompraResponse>> ObtenerComprasPorUsuarioAsync(int usuarioId)
            => await _compraRepo.ObtenerComprasPorUsuarioAsync(usuarioId);
    }
}
