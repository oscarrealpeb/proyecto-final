using Tienda.Api.DTOs.Producto;
using Tienda.Api.Models;
using Tienda.Api.Repositories.Productos;
using Tienda.Api.Utils;

namespace Tienda.Api.Services.Productos
{
    public class ProductoService : IProductoService
    {
        private readonly IProductoRepository _repo;

        public ProductoService(IProductoRepository repo)
        {
            _repo = repo;
        }

        // ================================
        //              CRUD
        // ================================

        public async Task<IEnumerable<ProductoResponse>> GetAll()
        {
            var productos = await _repo.GetAll();
            return productos.Select(MapToResponse);
        }

        public async Task<ProductoResponse?> GetById(int id)
        {
            var producto = await _repo.GetById(id);
            if (producto == null) return null;

            return MapToResponse(producto);
        }

        public async Task<int> Create(ProductoCreateRequest req)
        {
            var producto = new Producto
            {
                Nombre = req.Nombre,
                Precio = req.Precio,
                Categoria = req.Categoria,
                Subcategoria = req.Subcategoria,
                ImagenPrincipal = req.ImagenPrincipal,
                Detalles = req.Detalles,
                Stock = req.Stock,
                Ventas = 0
            };

            return await _repo.Create(producto);
        }

        public async Task<bool> Update(int id, ProductoUpdateRequest req)
        {
            var producto = new Producto
            {
                Nombre = req.Nombre,
                Precio = req.Precio,
                Categoria = req.Categoria,
                Subcategoria = req.Subcategoria,
                ImagenPrincipal = req.ImagenPrincipal,
                Detalles = req.Detalles,
                Stock = req.Stock
            };

            return await _repo.Update(id, producto);
        }

        public async Task<bool> Delete(int id)
        {
            return await _repo.Delete(id);
        }


        // ================================
        //           ESTADÍSTICAS
        // ================================

        public async Task<ProductoResponse?> GetMasVendido()
        {
            var p = await _repo.GetMasVendido();
            return p == null ? null : MapToResponse(p);
        }

        public async Task<ProductoResponse?> GetMenosVendido()
        {
            var p = await _repo.GetMenosVendido();
            return p == null ? null : MapToResponse(p);
        }

        public async Task<ProductoResponse?> GetMenosStock()
        {
            var p = await _repo.GetMenosStock();
            return p == null ? null : MapToResponse(p);
        }

        public async Task<ProductoResponse?> GetMasStock()
        {
            var p = await _repo.GetMasStock();
            return p == null ? null : MapToResponse(p);
        }

        public async Task<decimal> GetTotalStock()
        {
            return await _repo.GetTotalStock();
        }


        // ================================
        //              MAPEO
        // ================================

        private ProductoResponse MapToResponse(Producto p) =>
            new ProductoResponse
            {
                Id = p.Id,
                Nombre = p.Nombre,
                Precio = p.Precio,
                Categoria = p.Categoria,
                Subcategoria = p.Subcategoria,
                ImagenPrincipal = p.ImagenPrincipal,
                Detalles = p.Detalles,
                Stock = p.Stock,
                Ventas = p.Ventas
            };
    }
}
