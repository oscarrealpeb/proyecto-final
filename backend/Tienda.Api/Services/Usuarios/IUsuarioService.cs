using Tienda.Api.DTOs.Auth;
using Tienda.Api.Models;

namespace Tienda.Api.Services.Usuarios;

public interface IUsuarioService
{
    Task<bool> Registrar(RegisterRequest request);
    Task<LoginResponse?> Login(LoginRequest request);

    Task<Usuario?> ObtenerPorId(int id);
    Task<bool> Actualizar(int id, Usuario usuario);

    Task<bool> PatchUsuario(int id, UserPatch patch);

    Task<bool> CorreoExiste(string correo, int excluirId = 0);


    Task<bool> Eliminar(int id);

    Task<IEnumerable<int>> ObtenerIds();



}
