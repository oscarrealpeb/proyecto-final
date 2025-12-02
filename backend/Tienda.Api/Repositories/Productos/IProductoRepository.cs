using Tienda.Api.Models;

namespace Tienda.Api.Repositories.Productos
{
    public interface IProductoRepository
    {
        // ================================
        //               CRUD
        // ================================
        Task<IEnumerable<Producto>> GetAll();
        Task<Producto?> GetById(int id);
        Task<int> Create(Producto producto);
        Task<bool> Update(int id, Producto producto);
        Task<bool> Delete(int id);

        // ================================
        //           ESTADÍSTICAS
        // ================================
        Task<Producto?> GetMasVendido();
        Task<Producto?> GetMenosVendido();
        Task<Producto?> GetMenosStock();
        Task<Producto?> GetMasStock();
        Task<decimal> GetTotalStock();

        // ================================
        //       MÉTODOS PARA COMPRAS
        // ================================
        Task<Producto?> GetProductoAsync(int id);
        Task<bool> RestarStockAsync(int productoId, int cantidad);
    }
}
