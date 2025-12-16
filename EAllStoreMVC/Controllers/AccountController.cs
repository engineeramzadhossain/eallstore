using EAllStoreMVC.Data;
using EAllStoreMVC.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace EAllStoreMVC.Controllers
{
    public class AccountController : Controller
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly AppDbContext _context;
        private readonly CartService _cartService;

        public AccountController(UserManager<ApplicationUser> userManager, SignInManager<ApplicationUser> signInManager, AppDbContext context)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _context = context;
            _cartService = new CartService(_context);
        }

        // ===== Register =====
        [HttpGet]
        public IActionResult Register() => View();

        [HttpPost]
        public async Task<IActionResult> Register(RegisterViewModel model)
        {
            if (!ModelState.IsValid) return View(model);

            var user = new ApplicationUser { UserName = model.Email, Email = model.Email };
            var result = await _userManager.CreateAsync(user, model.Password);

            if (result.Succeeded)
            {
                await _signInManager.SignInAsync(user, isPersistent: false);

                // ✅ Get correct Identity User.Id and merge guest cart
                var guestKey = HttpContext.Session.GetString("GuestCartKey");
                await _cartService.MergeSessionCartToDb(HttpContext, HttpContext.Session, user.Id, guestKey);

                return RedirectToAction("Index", "Home");
            }

            foreach (var error in result.Errors) ModelState.AddModelError("", error.Description);
            return View(model);
        }

        // ===== Login =====
        [HttpGet]
        public IActionResult Login() => View();

        [HttpPost]
        public async Task<IActionResult> Login(LoginViewModel model, string returnUrl = null)
        {
            if (!ModelState.IsValid) return View(model);

            var result = await _signInManager.PasswordSignInAsync(model.Email, model.Password, false, false);
            if (result.Succeeded)
            {
                // Merge guest cart
                var user = await _userManager.FindByEmailAsync(model.Email);
                var guestKey = HttpContext.Session.GetString("GuestCartKey");
                await _cartService.MergeSessionCartToDb(HttpContext, HttpContext.Session, user.Id, guestKey);

                // Redirect to returnUrl if valid, otherwise fallback to Home
                if (!string.IsNullOrEmpty(returnUrl) && Url.IsLocalUrl(returnUrl))
                {
                    return Redirect(returnUrl);
                }

                return RedirectToAction("Index", "Home");
            }

            ModelState.AddModelError("", "Invalid login attempt.");
            return View(model);
        }


        // ===== Logout =====
        [HttpPost]
        public async Task<IActionResult> Logout()
        {
            await _signInManager.SignOutAsync();
            return RedirectToAction("Index", "Home");
        }

        // ===== Check authentication for JS =====
        [HttpGet]
        public IActionResult IsAuthenticated()
        {
            return Json(new { authenticated = User.Identity.IsAuthenticated });
        }

        [HttpPost]
        public async Task<JsonResult> CheckEmailExists([FromBody] EmailCheckRequest request)
        {
            bool exists = await _userManager.Users.AnyAsync(u => u.Email == request.Email);
            return Json(new { exists });
        }

        public class EmailCheckRequest
        {
            public string Email { get; set; }
        }

    }
}
