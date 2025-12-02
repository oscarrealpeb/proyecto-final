namespace Tienda.Api.DTOs.Auth
{
    public class LoginResponse
    {
        public int Id { get; set; }
        public string Nombres { get; set; } = null!;
        public string Token { get; set; } = null!; // pal backend
        public string Rol { get; set; } = null!;  // esto es reeimportante, es pal angular
    }
}
