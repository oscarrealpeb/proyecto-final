using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Tienda.Api.DTOs.Producto;
using Tienda.Api.Services.Productos;

namespace Tienda.Api.Controllers
{
    [ApiController]
    [Route("productos")]
    public class ProductoController : ControllerBase
    {
        private readonly IProductoService _service;

        public ProductoController(IProductoService service)
        {
            _service = service;
        }

        // ================================
        //           ESTADÍSTICAS
        // ================================

        [HttpGet("mas-vendido")]
        public async Task<IActionResult> GetMasVendido()
        {
            var p = await _service.GetMasVendido();
            return p == null ? NotFound() : Ok(p);
        }

        [HttpGet("menos-vendido")]
        public async Task<IActionResult> GetMenosVendido()
        {
            var p = await _service.GetMenosVendido();
            return p == null ? NotFound() : Ok(p);
        }

        [HttpGet("menos-stock")]
        public async Task<IActionResult> GetMenosStock()
        {
            var p = await _service.GetMenosStock();
            return p == null ? NotFound() : Ok(p);
        }

        [HttpGet("mas-stock")]
        public async Task<IActionResult> GetMasStock()
        {
            var p = await _service.GetMasStock();
            return p == null ? NotFound() : Ok(p);
        }

        [HttpGet("total-stock")]
        public async Task<IActionResult> GetTotalStock()
        {
            var total = await _service.GetTotalStock();
            return Ok(new { totalStock = total });
        }

        // ================================
        //           CRUD NORMAL
        // ================================

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetAll());
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var p = await _service.GetById(id);
            return p == null ? NotFound() : Ok(p);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] ProductoCreateRequest req)
        {
            var id = await _service.Create(req);
            return Created($"/productos/{id}", new { id });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] ProductoUpdateRequest req)
        {
            var ok = await _service.Update(id, req);
            return ok ? NoContent() : NotFound();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var ok = await _service.Delete(id);
            return ok ? NoContent() : NotFound();
        }
    }
}
