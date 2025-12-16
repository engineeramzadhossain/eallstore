using EAllStoreMVC.Data;
using EAllStoreMVC.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EAllStoreMVC.Helpers;


namespace EAllStoreMVC.Controllers
{
    public class ProductDetailsController : Controller
    {
        private readonly AppDbContext _context;
        private const string SessionCartKey = "Cart";

        public ProductDetailsController(AppDbContext context)
        {
            _context = context;
        }
        [HttpGet]
        public async Task<IActionResult> Details(int id)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId == id);
            if (product == null)
                return NotFound();

            var relatedProducts = await _context.Products
                .Where(p => p.CategoryId == product.CategoryId && p.ProductId != id)
                .Take(6)
                .ToListAsync();

            var cart = HttpContext.Session.Get<Dictionary<int, int>>(SessionCartKey) ?? new Dictionary<int, int>();

            var viewModel = new ProductDetailsViewModel
            {
                Product = product,
                RelatedProducts = relatedProducts,
                CartQuantities = cart
            };

            return View(viewModel);
        }
    }
}
