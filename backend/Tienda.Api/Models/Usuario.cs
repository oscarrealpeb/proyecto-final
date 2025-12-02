namespace Tienda.Api.Models
{
    public class Usuario
    {
        public int Id { get; set; }

        // Datos personales
        public string Nombres { get; set; } = null!;
        public string Apellidos { get; set; } = null!;
        public string Telefono { get; set; } = null!;
        public string Correo { get; set; } = null!;

        // Dirección
        public string Departamento { get; set; } = null!;
        public string Ciudad { get; set; } = null!;
        public string TipoCalle { get; set; } = null!;
        public string Numero1 { get; set; } = null!;
        public string Numero2 { get; set; } = null!;
        public string? Complemento { get; set; }
        public string? CodigoPostal { get; set; }

        // Seguridad
        public string PasswordHash { get; set; } = null!;
        public string PasswordSalt { get; set; } = null!;

        public string Rol { get; set; } = "Cliente";

    }
}
