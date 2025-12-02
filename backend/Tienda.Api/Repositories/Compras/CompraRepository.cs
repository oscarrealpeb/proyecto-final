using Dapper;
using Microsoft.Data.SqlClient;
using Tienda.Api.DTOs.Compras;

namespace Tienda.Api.Repositories.Compras
{
    public class CompraRepository : ICompraRepository
    {
        private readonly IConfiguration _config;

        public CompraRepository(IConfiguration config)
        {
            _config = config;
        }

        private SqlConnection GetConnection()
            => new SqlConnection(_config.GetConnectionString("DefaultConnection"));

        // ======================================================
        //  CREAR COMPRA
        // ======================================================
        public async Task<int> CrearCompraAsync(int usuarioId, decimal total)
        {
            using var conn = GetConnection();

            var sql = @"
                INSERT INTO Compras (UsuarioId, Total)
                VALUES (@UsuarioId, @Total);
                SELECT SCOPE_IDENTITY();
            ";

            var id = await conn.ExecuteScalarAsync<int>(sql, new { UsuarioId = usuarioId, Total = total });
            return id;
        }

        // ======================================================
        //  CREAR ITEM
        // ======================================================
        public async Task CrearItemAsync(int compraId, int productoId, int cantidad, decimal precioUnitario)
        {
            using var conn = GetConnection();

            var sql = @"
                INSERT INTO CompraItems (CompraId, ProductoId, Cantidad, PrecioUnitario)
                VALUES (@CompraId, @ProductoId, @Cantidad, @PrecioUnitario);
            ";

            await conn.ExecuteAsync(sql, new
            {
                CompraId = compraId,
                ProductoId = productoId,
                Cantidad = cantidad,
                PrecioUnitario = precioUnitario
            });
        }


        // ======================================================
        //  OBTENER COMPRAS POR USUARIO
        // ======================================================
        public async Task<IEnumerable<CompraResponse>> ObtenerComprasPorUsuarioAsync(int usuarioId)
        {
            using var conn = GetConnection();

            // 👇 MISMO FIX AQUI
            var sqlCompra = @"
                SELECT Id AS CompraId, UsuarioId, Total
                FROM Compras
                WHERE UsuarioId = @UsuarioId
            ";

            var sqlItems = "SELECT * FROM CompraItems WHERE CompraId = @CompraId";
            var sqlProducto = "SELECT Nombre FROM Productos WHERE Id = @Id";

            var compras = await conn.QueryAsync<CompraResponse>(sqlCompra, new { UsuarioId = usuarioId });

            foreach (var c in compras)
            {
                var items = await conn.QueryAsync<dynamic>(sqlItems, new { CompraId = c.CompraId });

                foreach (var it in items)
                {
                    string? nombre = await conn.QueryFirstOrDefaultAsync<string>(
                        sqlProducto, new { Id = it.ProductoId });

                    c.Items.Add(new ItemCompraDetalle
                    {
                        ProductoId = it.ProductoId,
                        Cantidad = it.Cantidad,
                        PrecioUnitario = it.PrecioUnitario,
                        NombreProducto = nombre ?? "Producto eliminado"
                    });
                }
            }

            return compras;
        }
    }
}
