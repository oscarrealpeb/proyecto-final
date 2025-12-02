using Dapper;
using System.Data;
using System.Data.Common;
using Tienda.Api.Models;

namespace Tienda.Api.Repositories.Usuarios;

public class UsuarioRepository : IUsuarioRepository
{
    private readonly IDbConnection _db;

    public UsuarioRepository(IDbConnection db)
    {
        _db = db;
    }

    public async Task<Usuario?> ObtenerPorCorreo(string correo)
    {
        return await _db.QueryFirstOrDefaultAsync<Usuario>(
            "SELECT * FROM Usuarios WHERE Correo = @Correo",
            new { Correo = correo }
        );
    }

    public async Task<Usuario?> ObtenerPorId(int id)
    {
        return await _db.QueryFirstOrDefaultAsync<Usuario>(
            "SELECT * FROM Usuarios WHERE Id = @Id",
            new { Id = id }
        );
    }

    public async Task<int> CrearUsuario(Usuario usuario)
    {
        var sql = @"
            INSERT INTO Usuarios
            (Nombres, Apellidos, Telefono, Correo,
             Departamento, Ciudad, TipoCalle, Numero1, Numero2, Complemento, CodigoPostal,
             PasswordHash, PasswordSalt, Rol)
            VALUES
            (@Nombres, @Apellidos, @Telefono, @Correo,
             @Departamento, @Ciudad, @TipoCalle, @Numero1, @Numero2, @Complemento, @CodigoPostal,
             @PasswordHash, @PasswordSalt, @Rol);

            SELECT CAST(SCOPE_IDENTITY() AS INT);
        ";

        return await _db.ExecuteScalarAsync<int>(sql, usuario);
    }

    public async Task<bool> ActualizarUsuario(int id, Usuario usuario)
    {
        usuario.Id = id;

        var sql = @"
            UPDATE Usuarios SET
                Nombres = @Nombres,
                Apellidos = @Apellidos,
                Telefono = @Telefono,
                Correo = @Correo,
                Departamento = @Departamento,
                Ciudad = @Ciudad,
                TipoCalle = @TipoCalle,
                Numero1 = @Numero1,
                Numero2 = @Numero2,
                Complemento = @Complemento,
                CodigoPostal = @CodigoPostal,
                Rol = @Rol
                {0}
            WHERE Id = @Id
        ";

        // Cambios de contraseña solo si vienen valores
        string passwordFragment = "";

        if (!string.IsNullOrEmpty(usuario.PasswordHash) &&
            !string.IsNullOrEmpty(usuario.PasswordSalt))
        {
            passwordFragment = @",
                PasswordHash = @PasswordHash,
                PasswordSalt = @PasswordSalt";
        }

        sql = string.Format(sql, passwordFragment);

        return await _db.ExecuteAsync(sql, usuario) > 0;
    }

    public async Task<bool> EliminarUsuario(int id)
    {
        return await _db.ExecuteAsync(
            "DELETE FROM Usuarios WHERE Id = @Id",
            new { Id = id }
        ) > 0;
    }

    public async Task<bool> ActualizarUsuarioPatch(Usuario usuario)
    {
        var campos = new List<string>();
        var p = new DynamicParameters();

        p.Add("Id", usuario.Id);

        if (usuario.Nombres != null)
        {
            campos.Add("Nombres = @Nombres");
            p.Add("Nombres", usuario.Nombres);
        }

        if (usuario.Apellidos != null)
        {
            campos.Add("Apellidos = @Apellidos");
            p.Add("Apellidos", usuario.Apellidos);
        }

        if (usuario.Correo != null)
        {
            campos.Add("Correo = @Correo");
            p.Add("Correo", usuario.Correo);
        }

        // SOLO si se envió password (hash ya viene desde el service)
        if (usuario.PasswordHash != null)
        {
            campos.Add("PasswordHash = @PasswordHash");
            p.Add("PasswordHash", usuario.PasswordHash);
        }

        if (usuario.PasswordSalt != null)
        {
            campos.Add("PasswordSalt = @PasswordSalt");
            p.Add("PasswordSalt", usuario.PasswordSalt);
        }

        // Si no hay cambios, no se ejecuta el update
        if (campos.Count == 0)
            return true;

        var sql = $@"
        UPDATE Usuarios 
        SET {string.Join(", ", campos)}
        WHERE Id = @Id
    ";

        var rows = await _db.ExecuteAsync(sql, p);
        return rows > 0;
    }

    public async Task<bool> CorreoExiste(string correo, int excluirId)
    {
        var sql = @"SELECT COUNT(*) 
                FROM Usuarios
                WHERE Correo = @correo AND Id <> @excluirId";

        int count = await _db.ExecuteScalarAsync<int>(sql, new { correo, excluirId });
        return count > 0;
    }

    public async Task<IEnumerable<int>> ObtenerIds()
    {
        string sql = "SELECT Id FROM Usuarios";

        var ids = await _db.QueryAsync<int>(sql);
        return ids;
    }




}
