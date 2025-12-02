using Tienda.Api.DTOs.Producto;

namespace Tienda.Api.Services.Productos
{
    public interface IProductoService
    {
        // ================================
        //              CRUD
        // ================================
        Task<IEnumerable<ProductoResponse>> GetAll();
        Task<ProductoResponse?> GetById(int id);
        Task<int> Create(ProductoCreateRequest request);
        Task<bool> Update(int id, ProductoUpdateRequest request);
        Task<bool> Delete(int id);

        // ================================
        //          ESTADÍSTICAS
        // ================================
        Task<ProductoResponse?> GetMasVendido();
        Task<ProductoResponse?> GetMenosVendido();
        Task<ProductoResponse?> GetMenosStock();
        Task<ProductoResponse?> GetMasStock();
        Task<decimal> GetTotalStock();
    }
}
