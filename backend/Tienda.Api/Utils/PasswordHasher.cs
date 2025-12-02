using System.Security.Cryptography;
using System.Text;

namespace Tienda.Api.Utils;

public static class PasswordHasher
{
    public static void GenerateHash(string password, out string hash, out string salt)
    {
        byte[] saltBytes = RandomNumberGenerator.GetBytes(16);
        salt = Convert.ToBase64String(saltBytes);

        using var sha256 = SHA256.Create();
        hash = Convert.ToBase64String(
            sha256.ComputeHash(Encoding.UTF8.GetBytes(password + salt))
        );
    }

    public static bool Verify(string password, string storedHash, string storedSalt)
    {
        using var sha256 = SHA256.Create();

        string newHash = Convert.ToBase64String(
            sha256.ComputeHash(Encoding.UTF8.GetBytes(password + storedSalt))
        );

        return newHash == storedHash;
    }
}
