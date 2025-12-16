using EAllStoreMVC.Data;
using EAllStoreMVC.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace EAllStoreMVC.Controllers
{
    public class CartController : Controller
    {
        private readonly AppDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly CartService _cartService;

        public CartController(AppDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
            _cartService = new CartService(context);
        }

        // ===== Merge Guest Cart to Logged-in User =====
        private async Task MergeIfAuthenticated()
        {
            if (User.Identity.IsAuthenticated)
            {
                var userId = _userManager.GetUserId(User);
                var guestCartKey = HttpContext.Session.GetString("GuestCartKey");
                await _cartService.MergeSessionCartToDb(HttpContext, HttpContext.Session, userId, guestCartKey);

                // Clear guest cart session key
                HttpContext.Session.Remove("GuestCartKey");
            }
        }

        // ===== Show Cart Page =====
        [HttpGet]
        public async Task<IActionResult> Cart()
        {
            var userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;
            var guestCartKey = User.Identity.IsAuthenticated ? null : EnsureGuestCartKey();

            if (User.Identity.IsAuthenticated) await MergeIfAuthenticated();

            var model = await _cartService.GetCart(HttpContext, HttpContext.Session, userId, guestCartKey, Url);
            return View(model);
        }

        // ===== Update Quantity =====
        [HttpPost]
        public async Task<IActionResult> UpdateQuantity([FromBody] QuantityUpdateRequest request)
        {
            var userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;
            var guestCartKey = User.Identity.IsAuthenticated ? null : EnsureGuestCartKey();

            var result = await _cartService.UpdateQuantity(HttpContext, HttpContext.Session, userId, guestCartKey, request.pid, request.change);
            return Json(result);
        }

        // ===== Get Cart Count for Badge =====
        [HttpGet]
        public async Task<IActionResult> CartCount()
        {
            var userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;
            var guestCartKey = User.Identity.IsAuthenticated ? null : EnsureGuestCartKey();

            int count = await _cartService.GetCartCount(HttpContext, HttpContext.Session, userId, guestCartKey);
            return Json(new { count });
        }

        // ===== Remove Single Item =====
        [HttpPost]
        public async Task<IActionResult> RemoveItem([FromBody] int productId)
        {
            var userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;
            var guestCartKey = User.Identity.IsAuthenticated ? null : EnsureGuestCartKey();

            int totalCount = await _cartService.RemoveItem(HttpContext, HttpContext.Session, userId, guestCartKey, productId);
            return Json(new { success = true, totalCount });
        }

        // ===== Remove All Items =====
        [HttpPost]
        public async Task<IActionResult> RemoveAll()
        {
            var userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;
            var guestCartKey = User.Identity.IsAuthenticated ? null : EnsureGuestCartKey();

            await _cartService.RemoveAll(HttpContext, HttpContext.Session, userId, guestCartKey);
            return Json(new { success = true, totalCount = 0 });
        }

        // ===== Called After Login Success =====
        [HttpPost]
        public async Task<IActionResult> OnLoginSuccess()
        {
            var userId = User?.Identity?.Name; // or however you fetch the user ID

            if (!string.IsNullOrEmpty(userId))
            {
                await _cartService.MergeSessionCartToDb(HttpContext, HttpContext.Session, userId);
            }

            // ✅ return JSON if login happens via AJAX
            int totalCount = await _cartService.GetCartCount(HttpContext, HttpContext.Session, userId, null);

            return Json(new { success = true, totalCount });
        }


        // ===== Get Product Quantity =====
        [HttpGet]
        public async Task<IActionResult> GetProductQuantity(int productId)
        {
            var userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;
            var guestCartKey = User.Identity.IsAuthenticated ? null : EnsureGuestCartKey();

            int quantity = await _cartService.GetProductQuantity(HttpContext, HttpContext.Session, userId, guestCartKey, productId);
            return Json(new { quantity });
        }

        // ===== DTO for UpdateQuantity =====
        public class QuantityUpdateRequest
        {
            public int pid { get; set; }
            public int change { get; set; }
        }
        private string EnsureGuestCartKey()
        {
            var key = HttpContext.Session.GetString("GuestCartKey");
            if (string.IsNullOrEmpty(key))
            {
                key = Guid.NewGuid().ToString();
                HttpContext.Session.SetString("GuestCartKey", key);
            }
            return key;
        }

    }
}
