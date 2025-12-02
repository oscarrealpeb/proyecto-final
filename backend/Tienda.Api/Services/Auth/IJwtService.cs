using Tienda.Api.Models;

namespace Tienda.Api.Services.Auth;

public interface IJwtService
{
    string GenerarToken(Usuario usuario);
}
