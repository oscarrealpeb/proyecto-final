namespace Tienda.Api.DTOs.Auth;

public class UserPatch
{
    public string? Nombres { get; set; }
    public string? Apellidos { get; set; }
    public string? Correo { get; set; }
    public string? Password { get; set; }
}
