namespace Tienda.Api.DTOs.Auth
{
    public class RegisterRequest
    {
        public string Nombres { get; set; } = null!;
        public string Apellidos { get; set; } = null!;
        public string Telefono { get; set; } = null!;
        public string Correo { get; set; } = null!;

        public string Departamento { get; set; } = null!;
        public string Ciudad { get; set; } = null!;
        public string TipoCalle { get; set; } = null!;
        public string Numero1 { get; set; } = null!;
        public string Numero2 { get; set; } = null!;
        public string? Complemento { get; set; }
        public string? CodigoPostal { get; set; }

        public string Password { get; set; } = null!;
    }
}
