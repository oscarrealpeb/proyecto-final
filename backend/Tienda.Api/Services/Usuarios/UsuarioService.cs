using Tienda.Api.DTOs.Auth;
using Tienda.Api.Models;
using Tienda.Api.Repositories.Usuarios;
using Tienda.Api.Services.Auth;
using Tienda.Api.Utils;

namespace Tienda.Api.Services.Usuarios;

public class UsuarioService : IUsuarioService
{
    private readonly IUsuarioRepository _repo;
    private readonly IJwtService _jwt;

    public UsuarioService(IUsuarioRepository repo, IJwtService jwt)
    {
        _repo = repo;
        _jwt = jwt;
    }

    // ============================================================
    // REGISTRO — ya validaba correo duplicado
    // ============================================================
    public async Task<bool> Registrar(RegisterRequest request)
    {
        var existe = await _repo.ObtenerPorCorreo(request.Correo);
        if (existe != null)
            throw new AppException("El correo ya está registrado");

        PasswordHasher.GenerateHash(request.Password, out string hash, out string salt);

        var usuario = new Usuario
        {
            Nombres = request.Nombres,
            Apellidos = request.Apellidos,
            Telefono = request.Telefono,
            Correo = request.Correo,
            Departamento = request.Departamento,
            Ciudad = request.Ciudad,
            TipoCalle = request.TipoCalle,
            Numero1 = request.Numero1,
            Numero2 = request.Numero2,
            Complemento = request.Complemento,
            CodigoPostal = request.CodigoPostal,
            PasswordHash = hash,
            PasswordSalt = salt,
            Rol = "Cliente"
        };

        var id = await _repo.CrearUsuario(usuario);
        return id > 0;
    }

    // ============================================================
    // LOGIN (corrección: diferenciar errores)
    // ============================================================
    public async Task<LoginResponse?> Login(LoginRequest request)
    {
        var usuario = await _repo.ObtenerPorCorreo(request.Correo);

        // CORREO NO EXISTE
        if (usuario == null)
            throw new AppException("CorreoNoEncontrado");

        // CONTRASEÑA INCORRECTA
        bool valido = PasswordHasher.Verify(request.Password, usuario.PasswordHash, usuario.PasswordSalt);
        if (!valido)
            throw new AppException("ContraseñaIncorrecta");

        string token = _jwt.GenerarToken(usuario);

        return new LoginResponse
        {
            Id = usuario.Id,
            Nombres = usuario.Nombres,
            Rol = usuario.Rol,
            Token = token
        };
    }


    public Task<Usuario?> ObtenerPorId(int id)
        => _repo.ObtenerPorId(id);

    // ============================================================
    // PUT — validar correo duplicado ANTES de actualizar
    // ============================================================
    public async Task<bool> Actualizar(int id, Usuario usuario)
    {
        bool existe = await _repo.CorreoExiste(usuario.Correo, id);

        if (existe)
            throw new AppException("El correo ya está registrado");  // ✔ CORREGIDO

        return await _repo.ActualizarUsuario(id, usuario);
    }


    public Task<bool> Eliminar(int id)
        => _repo.EliminarUsuario(id);

    // ============================================================
    // PATCH — validar correo duplicado ANTES de actualizar
    // ============================================================
    public async Task<bool> PatchUsuario(int id, UserPatch patch)
    {
        var usuario = await _repo.ObtenerPorId(id);
        if (usuario == null)
            return false;

        // ===== VALIDACIÓN DE CORREO =====
        if (patch.Correo != null)
        {
            bool existe = await _repo.CorreoExiste(patch.Correo, id);
            if (existe)
                throw new AppException("El correo ya está registrado");  // ✔ CORREGIDO

            usuario.Correo = patch.Correo;
        }

        if (patch.Nombres != null)
            usuario.Nombres = patch.Nombres;

        if (patch.Apellidos != null)
            usuario.Apellidos = patch.Apellidos;

        if (patch.Password != null)
        {
            PasswordHasher.GenerateHash(patch.Password, out string hash, out string salt);
            usuario.PasswordHash = hash;
            usuario.PasswordSalt = salt;
        }

        return await _repo.ActualizarUsuarioPatch(usuario);
    }

    // ============================================================
    // MÉTODO UTILIZADO PARA VALIDAR CORREO (PATCH + PUT)
    // ============================================================
    public async Task<bool> CorreoExiste(string correo, int excluirId = 0)
    {
        return await _repo.CorreoExiste(correo, excluirId);
    }

    public Task<IEnumerable<int>> ObtenerIds()
    {
        return _repo.ObtenerIds();
    }



}
