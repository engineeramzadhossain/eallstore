using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EAllStoreMVC.Models;
using EAllStoreMVC.Data;
using Microsoft.AspNetCore.Identity;
using System.Linq;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace EAllStoreMVC.Controllers
{
    public class HomeController : Controller
    {
        private readonly AppDbContext _context;
        private readonly CartService _cartService;
        private readonly UserManager<ApplicationUser> _userManager;

        public HomeController(AppDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
            _cartService = new CartService(context);
        }

        // ================= Index =================
        public async Task<IActionResult> Index()
        {
            string userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;

            // Merge session cart into DB for logged-in users
            if (!string.IsNullOrEmpty(userId))
                await _cartService.MergeSessionCartToDb(HttpContext, HttpContext.Session, userId);

            // Get cart items for highlighting (pass HttpContext + Session + userId + placeholder string + Url)
            var cartItems = await _cartService.GetCartItems(
                HttpContext,
                HttpContext.Session,
                userId,
                "",    // placeholder string for required parameter
                Url
            );

            var cartQuantities = cartItems.ToDictionary(x => x.ProductId, x => x.Quantity);

            var model = new IndexViewModel
            {
                Categories = await _context.Categories.AsNoTracking().ToListAsync(),
                Products = await _context.Products.AsNoTracking().ToListAsync(),
                GoogleAds = await _context.GoogleAds.AsNoTracking().ToListAsync(),
                AmazonAds = await _context.AmazonAds.AsNoTracking().ToListAsync(),
                WalmartAds = await _context.WalmartAds.AsNoTracking().ToListAsync(),
                AliExpressAds = await _context.AliExpressAds.AsNoTracking().ToListAsync(),
                CartQuantities = cartQuantities
            };

            return View(model);
        }

        // ================= AJAX Search Products =================
        [HttpGet]
        public async Task<IActionResult> SearchProducts(string searchTerm = "", string categoryId = "")
        {
            var productsQuery = _context.Products.AsQueryable();

            if (!string.IsNullOrWhiteSpace(searchTerm))
                productsQuery = productsQuery.Where(p => p.Pname.ToLower().Contains(searchTerm.Trim().ToLower()));

            if (!string.IsNullOrWhiteSpace(categoryId) && int.TryParse(categoryId, out int catId) && catId > 0)
                productsQuery = productsQuery.Where(p => p.CategoryId == catId);

            var filteredProducts = await productsQuery.AsNoTracking().ToListAsync();

            string userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;

            // Get cart items for highlighting (pass HttpContext + Session + userId + placeholder string + Url)
            var cartItems = await _cartService.GetCartItems(
                HttpContext,
                HttpContext.Session,
                userId,
                "",    // placeholder string
                Url
            );

            var cartQuantities = cartItems.ToDictionary(x => x.ProductId, x => x.Quantity);

            var viewModel = new IndexViewModel
            {
                Products = filteredProducts,
                CartQuantities = cartQuantities
            };

            return PartialView("_PartialProduct", viewModel);
        }
    }
}
