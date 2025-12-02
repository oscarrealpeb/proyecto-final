using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using Tienda.Api.DTOs.Auth;
using Tienda.Api.Services.Auth;
using Tienda.Api.Services.Usuarios;
using Tienda.Api.Utils;

namespace Tienda.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IUsuarioService _service;
    private readonly IJwtService _jwt;

    public AuthController(IUsuarioService service, IJwtService jwt)
    {
        _service = service;
        _jwt = jwt;
    }

    // ============================
    // REGISTER
    // ============================
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        try
        {
            await _service.Registrar(request);

            return Ok(new
            {
                success = true,
                message = "Usuario registrado correctamente"
            });
        }
        catch (AppException ex)
        {
            // Error conocido
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch
        {
            // Error inesperado
            return BadRequest(new { success = false, message = "ErrorDesconocido" });
        }
    }


    // ============================
    // LOGIN
    // ============================
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        try
        {
            var result = await _service.Login(request);

            return Ok(new
            {
                success = true,
                id = result!.Id,
                nombres = result.Nombres,
                rol = result.Rol,
                token = result.Token
            });
        }
        catch (AppException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch
        {
            return BadRequest(new { success = false, message = "ErrorDesconocido" });
        }
    }


    // ============================
    // GET PROFILE
    // ============================
    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var token = HttpContext.Request.Headers["Authorization"].ToString().Replace("Bearer ", "");
        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);

        int id = int.Parse(jwt.Claims.First(c => c.Type == "id").Value);

        var usuario = await _service.ObtenerPorId(id);
        if (usuario == null)
            return NotFound(new { success = false, message = "UsuarioNoEncontrado" });

        return Ok(usuario);
    }


    // ============================
    // UPDATE PROFILE (PUT)
    // ============================
    [Authorize]
    [HttpPut("me")]
    public async Task<IActionResult> Update(UpdateUsuarioRequest request)
    {
        try
        {
            var token = HttpContext.Request.Headers["Authorization"].ToString().Replace("Bearer ", "");
            var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);

            int id = int.Parse(jwt.Claims.First(c => c.Type == "id").Value);

            var usuarioActual = await _service.ObtenerPorId(id);

            if (usuarioActual == null)
                return NotFound(new { success = false, message = "UsuarioNoEncontrado" });

            // Actualización normal
            usuarioActual.Nombres = request.Nombres;
            usuarioActual.Apellidos = request.Apellidos;
            usuarioActual.Telefono = request.Telefono;
            usuarioActual.Correo = request.Correo;
            usuarioActual.Departamento = request.Departamento;
            usuarioActual.Ciudad = request.Ciudad;
            usuarioActual.TipoCalle = request.TipoCalle;
            usuarioActual.Numero1 = request.Numero1;
            usuarioActual.Numero2 = request.Numero2;
            usuarioActual.Complemento = request.Complemento;
            usuarioActual.CodigoPostal = request.CodigoPostal;

            if (!string.IsNullOrWhiteSpace(request.Password))
            {
                PasswordHasher.GenerateHash(request.Password, out string hash, out string salt);
                usuarioActual.PasswordHash = hash;
                usuarioActual.PasswordSalt = salt;
            }

            await _service.Actualizar(id, usuarioActual);

            var nuevoToken = _jwt.GenerarToken(usuarioActual);

            return Ok(new
            {
                success = true,
                message = "Usuario actualizado correctamente",
                token = nuevoToken
            });
        }
        catch (AppException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch
        {
            return BadRequest(new { success = false, message = "ErrorActualizando" });
        }
    }




    // ============================
    // PATCH PROFILE
    // ============================
    [Authorize]
    [HttpPatch("me")]
    public async Task<IActionResult> PatchMe(UserPatch patch)
    {
        try
        {
            var token = HttpContext.Request.Headers["Authorization"]
                .ToString().Replace("Bearer ", "");

            var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);
            int id = int.Parse(jwt.Claims.First(c => c.Type == "id").Value);

            await _service.PatchUsuario(id, patch);

            var usuarioActualizado = await _service.ObtenerPorId(id);
            var nuevoToken = _jwt.GenerarToken(usuarioActualizado!);

            return Ok(new
            {
                success = true,
                message = "Perfil actualizado",
                token = nuevoToken
            });
        }
        catch (AppException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch
        {
            return BadRequest(new { success = false, message = "ErrorActualizando" });
        }
    }


    // ============================
    // DELETE ACCOUNT
    // ============================
    [Authorize]
    [HttpDelete("me")]
    public async Task<IActionResult> Delete()
    {
        var token = HttpContext.Request.Headers["Authorization"].ToString().Replace("Bearer ", "");
        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);

        int id = int.Parse(jwt.Claims.First(c => c.Type == "id").Value);

        bool ok = await _service.Eliminar(id);
        return ok ? Ok(new { success = true }) :
                    BadRequest(new { success = false, message = "ErrorEliminando" });
    }


    // ============================
    // VERIFY PASSWORD
    // ============================
    [Authorize]
    [HttpPost("verify-password")]
    public async Task<IActionResult> VerifyPassword([FromBody] VerifyPasswordRequest request)
    {
        var token = HttpContext.Request.Headers["Authorization"]
            .ToString().Replace("Bearer ", "");

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);

        int id = int.Parse(jwt.Claims.First(c => c.Type == "id").Value);

        var usuario = await _service.ObtenerPorId(id);

        if (usuario == null)
            return NotFound(new { valid = false });

        bool valido = PasswordHasher.Verify(
            request.Password,
            usuario.PasswordHash,
            usuario.PasswordSalt
        );

        return Ok(new { valid = valido });
    }


    // ============================
    // LISTAR SOLO IDS DE USUARIOS
    // ============================
    [HttpGet("ids")]
    public async Task<IActionResult> ObtenerIds()
    {
        var ids = await _service.ObtenerIds();
        return Ok(ids);
    }
}


