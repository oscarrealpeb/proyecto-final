using Dapper;
using Microsoft.Data.SqlClient;
using Tienda.Api.Models;

namespace Tienda.Api.Repositories.Productos
{
    public class ProductoRepository : IProductoRepository
    {
        private readonly IConfiguration _config;

        public ProductoRepository(IConfiguration config)
        {
            _config = config;
        }

        private SqlConnection GetConnection()
            => new SqlConnection(_config.GetConnectionString("DefaultConnection"));

        // ================================
        //               CRUD
        // ================================

        public async Task<IEnumerable<Producto>> GetAll()
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM Productos";
            return await connection.QueryAsync<Producto>(sql);
        }

        public async Task<Producto?> GetById(int id)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM Productos WHERE Id = @Id";
            return await connection.QueryFirstOrDefaultAsync<Producto>(sql, new { Id = id });
        }

        public async Task<int> Create(Producto producto)
        {
            using var connection = GetConnection();

            var sql = @"INSERT INTO Productos 
                (Nombre, Precio, Categoria, Subcategoria, ImagenPrincipal, Detalles, Stock, Ventas)
                VALUES (@Nombre, @Precio, @Categoria, @Subcategoria, @ImagenPrincipal, @Detalles, @Stock, @Ventas);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            return await connection.ExecuteScalarAsync<int>(sql, producto);
        }

        public async Task<bool> Update(int id, Producto producto)
        {
            using var connection = GetConnection();

            var sql = @"UPDATE Productos SET 
                        Nombre = @Nombre,
                        Precio = @Precio,
                        Categoria = @Categoria,
                        Subcategoria = @Subcategoria,
                        ImagenPrincipal = @ImagenPrincipal,
                        Detalles = @Detalles,
                        Stock = @Stock
                        WHERE Id = @Id";

            producto.Id = id;

            var rows = await connection.ExecuteAsync(sql, producto);
            return rows > 0;
        }

        public async Task<bool> Delete(int id)
        {
            using var connection = GetConnection();

            var sql = "DELETE FROM Productos WHERE Id = @Id";
            var rows = await connection.ExecuteAsync(sql, new { Id = id });
            return rows > 0;
        }


        // ================================
        //           ESTADÍSTICAS
        // ================================

        public async Task<Producto?> GetMasVendido()
        {
            using var connection = GetConnection();
            var sql = @"
                SELECT TOP 1 * 
                FROM Productos
                ORDER BY Ventas DESC, Id ASC";
            return await connection.QueryFirstOrDefaultAsync<Producto>(sql);
        }

        public async Task<Producto?> GetMenosVendido()
        {
            using var connection = GetConnection();
            var sql = @"
                SELECT TOP 1 * 
                FROM Productos
                ORDER BY Ventas ASC, Id ASC";
            return await connection.QueryFirstOrDefaultAsync<Producto>(sql);
        }

        public async Task<IEnumerable<Producto>> GetSinVentas()
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM Productos WHERE Ventas = 0 ORDER BY Nombre";
            return await connection.QueryAsync<Producto>(sql);
        }

        public async Task<Producto?> GetMenosStock()
        {
            using var connection = GetConnection();
            var sql = @"
                SELECT TOP 1 * 
                FROM Productos
                ORDER BY Stock ASC, Id ASC";
            return await connection.QueryFirstOrDefaultAsync<Producto>(sql);
        }

        public async Task<Producto?> GetMasStock()
        {
            using var connection = GetConnection();
            var sql = @"
                SELECT TOP 1 * 
                FROM Productos
                ORDER BY Stock DESC, Id ASC";
            return await connection.QueryFirstOrDefaultAsync<Producto>(sql);
        }

        public async Task<decimal> GetTotalStock()
        {
            using var connection = GetConnection();

            const string sql = "SELECT SUM(ISNULL(Stock, 0)) FROM Productos";

            decimal? result = await connection.ExecuteScalarAsync<decimal?>(sql);

            return result ?? 0;
        }
    
        public async Task<Producto?> GetProductoAsync(int id)
        {
            using var connection = GetConnection();
            var sql = "SELECT * FROM Productos WHERE Id = @Id";
            return await connection.QueryFirstOrDefaultAsync<Producto>(sql, new { Id = id });
        }

        public async Task<bool> RestarStockAsync(int productoId, int cantidad)
        {
            using var connection = GetConnection();

            var sql = @"
                UPDATE Productos
                SET Stock = Stock - @Cantidad,
                    Ventas = Ventas + @Cantidad
                WHERE Id = @ProductoId AND Stock >= @Cantidad;
            ";

            var rows = await connection.ExecuteAsync(sql, new
            {
                ProductoId = productoId,
                Cantidad = cantidad
            });

            return rows > 0; // True si se actualizó (stock suficiente)
        }






    }
}
