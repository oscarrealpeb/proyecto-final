using Tienda.Api.Models;

namespace Tienda.Api.Repositories.Usuarios;

public interface IUsuarioRepository
{
    Task<int> CrearUsuario(Usuario usuario);
    Task<Usuario?> ObtenerPorCorreo(string correo);
    Task<Usuario?> ObtenerPorId(int id);
    Task<bool> ActualizarUsuario(int id, Usuario usuario);

    Task<bool> ActualizarUsuarioPatch(Usuario usuario);

    Task<bool> CorreoExiste(string correo, int excluirId);

    Task<bool> EliminarUsuario(int id);

    Task<IEnumerable<int>> ObtenerIds();


}
