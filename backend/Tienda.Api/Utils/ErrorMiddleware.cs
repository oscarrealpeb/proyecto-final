using System.Net;
using System.Text.Json;

namespace Tienda.Api.Utils;

public class ErrorMiddleware
{
    private readonly RequestDelegate _next;

    public ErrorMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (AppException ex)  // errores controlados
        {
            context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
            context.Response.ContentType = "application/json";

            var json = JsonSerializer.Serialize(new
            {
                success = false,
                message = ex.Message
            });

            await context.Response.WriteAsync(json);
        }
        catch (Exception)
        {
            // errores inesperados
            context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
            context.Response.ContentType = "application/json";

            var json = JsonSerializer.Serialize(new
            {
                success = false,
                message = "Error interno del servidor"
            });

            await context.Response.WriteAsync(json);
        }
    }
}
