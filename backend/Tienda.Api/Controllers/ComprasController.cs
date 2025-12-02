using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Tienda.Api.DTOs.Compras;
using Tienda.Api.Services.Compras;
using Tienda.Api.Utils;

namespace Tienda.Api.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class ComprasController : ControllerBase
    {
        private readonly ICompraService _service;

        public ComprasController(ICompraService service)
        {
            _service = service;
        }

        // ======================================================
        //  CREAR COMPRA (CLIENTE)
        // ======================================================
        [HttpPost]
        [Authorize]
        public async Task<IActionResult> CrearCompra(CrearCompraRequest request)
        {
            try
            {
                await _service.CrearCompraAsync(request);

                return Ok(new { message = "Compra realizada correctamente" });
            }
            catch (AppException ex)
            {
                // Excepciones controladas (stock, producto no encontrado, etc.)
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception)
            {
                // Por si algo raro pasa
                return BadRequest(new { error = "Error al procesar la compra" });
            }
        }
        

        // ======================================================
        //  VER COMPRAS POR USUARIO (ADMIN)
        // ======================================================
        [HttpGet("usuario/{id}")]

        public async Task<IActionResult> ObtenerComprasUsuario(int id)
        {
            var compras = await _service.ObtenerComprasPorUsuarioAsync(id);
            return Ok(compras);
        }
    }
}
