using Azure.Core;
using EAllStoreMVC.Data;
using EAllStoreMVC.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace EAllStoreMVC.Controllers
{
    public class CheckoutController : Controller
    {
        private readonly AppDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly CartService _cartService;

        public CheckoutController(AppDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
            _cartService = new CartService(context);
        }

        private string GetGuestCartKey()
        {
            var guestId = HttpContext.Session.GetString("GuestCartKey");
            if (string.IsNullOrEmpty(guestId))
            {
                guestId = Guid.NewGuid().ToString();
                HttpContext.Session.SetString("GuestCartKey", guestId);
            }
            return guestId;
        }

        public async Task<IActionResult> Index()
        {
            // Identify user or guest
            string userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;
            string guestCartKey = GetGuestCartKey();

            // Get cart view model
            var cartViewModel = await _cartService.GetCart(HttpContext, HttpContext.Session, userId, guestCartKey, Url);

            // Initialize checkout view model
            var model = new CheckoutViewModel
            {
                Cart = cartViewModel
            };

            if (User.Identity.IsAuthenticated)
            {
                model.IsAuthenticated = true;
                model.UserName = User.Identity.Name;
                model.Email = User.Claims.FirstOrDefault(c => c.Type.Contains("email"))?.Value;

                // Get user default address (if any)
                var defaultAddress = await _context.ShippingAddresses
                    .Where(a => a.UserId == userId)
                    .OrderByDescending(a => a.Id)
                    .FirstOrDefaultAsync();

                if (defaultAddress != null)
                {
                    model.ShipFullName = defaultAddress.FullName;
                    model.ShipPhone = defaultAddress.Phone;
                    model.ShipAddress1 = defaultAddress.Address1;
                    model.ShipAddress2 = defaultAddress.Address2;
                    model.ShipCity = defaultAddress.City;
                    model.ShipState = defaultAddress.State;
                    model.ShipPostalCode = defaultAddress.PostalCode;
                    model.ShipCountry = defaultAddress.Country;
                }
                else
                {
                    // fallback to username if no default address
                    model.ShipFullName = User.Identity.Name;
                }

                // Optional phone from saved addresses
                model.UserPhone = await _context.ShippingAddresses
                    .Where(a => a.UserId == userId)
                    .Select(a => a.Phone)
                    .FirstOrDefaultAsync();

                // All saved addresses for selection
                model.SavedAddresses = await _context.ShippingAddresses
                    .Where(a => a.UserId == userId)
                    .Select(a => new CheckoutViewModel.ShippingAddress
                    {
                        Id = a.Id,
                        FullName = a.FullName,
                        Phone = a.Phone,
                        Address1 = a.Address1,
                        Address2 = a.Address2,
                        City = a.City,
                        County = a.County,
                        State = a.State,
                        PostalCode = a.PostalCode,
                        Country = a.Country
                    }).ToListAsync();

                model.PaymentMethod = "card"; // default
            }
            else
            {
                // Guest user – populate from session if available
                model.ShipFullName = HttpContext.Session.GetString("GuestShipFullName") ?? "";
                model.ShipPhone = HttpContext.Session.GetString("GuestShipPhone") ?? "";
                model.ShipAddress1 = HttpContext.Session.GetString("GuestShipAddress1") ?? "";
                model.ShipAddress2 = HttpContext.Session.GetString("GuestShipAddress2") ?? "";
                model.ShipCity = HttpContext.Session.GetString("GuestShipCity") ?? "";
                model.ShipState = HttpContext.Session.GetString("GuestShipState") ?? "";
                model.ShipPostalCode = HttpContext.Session.GetString("GuestShipPostalCode") ?? "";
                model.ShipCountry = HttpContext.Session.GetString("GuestShipCountry") ?? "";
                model.PaymentMethod = HttpContext.Session.GetString("GuestPaymentMethod") ?? "";
            }

            // Calculate totals
            model.Discount = cartViewModel.Save;
            model.TotalSave = model.Discount + cartViewModel.PromoDiscount;
            model.TotalDiscountedPriceAfterPromo = cartViewModel.TotalDPrice - model.TotalSave;
            model.EstimatedTax = model.TotalDiscountedPriceAfterPromo * 0.05m;
            model.EstimatedTotal = model.TotalDiscountedPriceAfterPromo + model.EstimatedTax + model.ShippingAmount;

            return View("Checkout", model);
        }



        [HttpPost]
        public async Task<IActionResult> ApplyPromo([FromBody] CheckoutViewModel vm)
        {
            if (vm == null || string.IsNullOrWhiteSpace(vm.PromoCode))
                return Json(new { success = false, message = "Promo code is required." });

            try
            {
                string userId = User.Identity.IsAuthenticated ? _userManager.GetUserId(User) : null;
                string guestCartKey = GetGuestCartKey();

                var cart = await _cartService.GetCart(HttpContext, HttpContext.Session, userId, guestCartKey, Url);
                if (cart == null || !cart.CartItems.Any())
                    return Json(new { success = false, message = "Cart is empty." });

                var coupon = await _context.Coupons
                    .FirstOrDefaultAsync(c => c.Code == vm.PromoCode && c.IsActive);

                if (coupon == null)
                    return Json(new { success = false, message = "Invalid or inactive promo code." });

                if (!string.IsNullOrEmpty(cart.PromoCode))
                    return Json(new { success = false, message = "Promo code already applied." });

                if (User.Identity.IsAuthenticated)
                {
                    bool alreadyUsed = await _context.CouponRedemptions
                        .AnyAsync(r => r.CouponId == coupon.CouponId && r.UserId == userId);
                    if (alreadyUsed)
                        return Json(new { success = false, message = "Promo code has already been used." });
                }

                decimal promoDiscount = coupon.DiscountType == "Percentage"
                    ? Math.Round(cart.TotalDPrice * coupon.DiscountValue / 100, 2)
                    : Math.Min(cart.TotalDPrice, coupon.DiscountValue);

                cart.PromoDiscount = promoDiscount;
                cart.PromoCode = coupon.Code;

                decimal subtotal = cart.TotalPrice;
                decimal productsDiscount = cart.Save;
                decimal discountedSubtotal = cart.TotalDPrice - promoDiscount;
                decimal shipping = vm?.ShippingAmount ?? 0m;

                decimal tax = Math.Round(discountedSubtotal * 0.05m, 2);
                decimal total = discountedSubtotal + shipping + tax;
                decimal totalSave = productsDiscount + promoDiscount;

                string discountText = coupon.DiscountType == "Percentage"
                    ? $"{coupon.DiscountValue}% off"
                    : $"${promoDiscount:F2} off";

                return Json(new
                {
                    success = true,
                    discountText,
                    subtotal,
                    productsDiscount,
                    promoDiscount,
                    discountedSubtotal,
                    shipping,
                    tax,
                    total,
                    totalSave
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ApplyPromo error: {ex}");
                return Json(new { success = false, message = "Error applying promo code.", detail = ex.Message });
            }
        }

        // Endpoint for client-side email check
        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> CheckEmailExists(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return Json(new { exists = false });

            var user = await _userManager.FindByEmailAsync(email);
            return Json(new { exists = user != null });
        }
        [HttpPost]
        public IActionResult UpdateGuestShippingSession([FromBody] CheckoutViewModel vm)
        {
            HttpContext.Session.SetString("GuestShipFullName", vm.ShipFullName ?? "");
            HttpContext.Session.SetString("GuestShipPhone", vm.ShipPhone ?? "");
            HttpContext.Session.SetString("GuestShipAddress1", vm.ShipAddress1 ?? "");
            HttpContext.Session.SetString("GuestShipAddress2", vm.ShipAddress2 ?? "");
            HttpContext.Session.SetString("GuestShipCity", vm.ShipCity ?? "");
            HttpContext.Session.SetString("GuestShipState", vm.ShipState ?? "");
            HttpContext.Session.SetString("GuestShipPostalCode", vm.ShipPostalCode ?? "");
            HttpContext.Session.SetString("GuestShipCountry", vm.ShipCountry ?? "");

            return Json(new { success = true });
        }



        public class PromoRequest
        {
            public string PromoCode { get; set; }
            public decimal Shipping { get; set; }
        }

        [HttpPost]
        public async Task<IActionResult> PlaceOrder([FromBody] CheckoutViewModel vm)
        {
            if (vm == null || vm.Cart?.CartItems == null || !vm.Cart.CartItems.Any())
                return Json(new { success = false, message = "Cart is empty or invalid." });

            try
            {
                // ===== 1️⃣ Ensure all required fields have safe defaults =====
                vm.UserName ??= "";
                vm.Email ??= "";
                vm.GuestName ??= "Guest";
                vm.GuestEmail ??= "guest@example.com";
                vm.ShipFullName ??= "Guest";
                vm.ShipPhone ??= "";
                vm.ShipAddress1 ??= "";
                vm.ShipAddress2 ??= "";
                vm.ShipCity ??= "";
                vm.ShipState ??= "";
                vm.ShipPostalCode ??= "";
                vm.ShipCountry ??= "";
                vm.PaymentMethod ??= "card";

                // ===== 2️⃣ Calculate totals safely =====
                decimal subtotal = vm.Cart.TotalPrice;
                decimal productsDiscount = vm.Cart.Save;
                decimal promoDiscount = vm.Cart.PromoDiscount;
                decimal totalSave = productsDiscount + promoDiscount;
                decimal discountedTotal = vm.Cart.TotalDPrice - promoDiscount;

                decimal shipping = vm.ShippingOption switch
                {
                    "expedited" => 9.99m,
                    "overnight" => 19.99m,
                    _ => 0m
                };

                decimal tax = Math.Round(discountedTotal * 0.05m, 2);
                decimal total = discountedTotal + shipping + tax;

                // ===== 3️⃣ Determine customer =====
                string customerName, customerEmail;
                string? userId = null;

                if (User.Identity.IsAuthenticated)
                {
                    var user = await _userManager.GetUserAsync(User);
                    userId = _userManager.GetUserId(User);
                    customerName = string.IsNullOrWhiteSpace(vm.UserName) ? user.UserName : vm.UserName;
                    customerEmail = string.IsNullOrWhiteSpace(vm.Email) ? user.Email : vm.Email;
                }
                else
                {
                    customerName = vm.GuestName;
                    customerEmail = vm.GuestEmail;
                }

                // ===== 4️⃣ Validate Products =====
                var productIds = vm.Cart.CartItems.Select(i => i.ProductId).ToList();
                var dbProducts = await _context.Products
                    .Where(p => productIds.Contains(p.ProductId))
                    .ToDictionaryAsync(p => p.ProductId);

                foreach (var item in vm.Cart.CartItems)
                {
                    if (!dbProducts.ContainsKey(item.ProductId))
                        return Json(new { success = false, message = $"Product with ID {item.ProductId} does not exist." });

                    // Ensure price is valid
                    item.Price = dbProducts[item.ProductId].Pprice ?? 0;
                    item.Quantity = Math.Max(1, item.Quantity);
                }

                // ===== 5️⃣ Save Shipping Address =====
                var shippingAddress = new ShippingAddress
                {
                    FullName = vm.ShipFullName,
                    Phone = vm.ShipPhone,
                    Address1 = vm.ShipAddress1,
                    Address2 = vm.ShipAddress2,
                    City = vm.ShipCity,
                    State = vm.ShipState,
                    PostalCode = vm.ShipPostalCode,
                    Country = vm.ShipCountry,
                    UserId = userId
                };
                _context.ShippingAddresses.Add(shippingAddress);
                await _context.SaveChangesAsync();

                // ===== 6️⃣ Create Order =====
                var order = new Order
                {
                    UserId = userId,
                    ShippingAddressId = shippingAddress.Id,
                    ShippingMethod = vm.ShippingOption,
                    PaymentMethod = vm.PaymentMethod,
                    Subtotal = subtotal,
                    Shipping = shipping,
                    Discount = totalSave,
                    Tax = tax,
                    Total = total,
                    Status = "PendingPayment",
                    CreatedAt = DateTime.UtcNow,
                    CartItems = new List<OrderItem>()
                };

                foreach (var item in vm.Cart.CartItems)
                {
                    order.CartItems.Add(new OrderItem
                    {
                        ProductId = item.ProductId,
                        Quantity = item.Quantity,
                        Price = item.Price
                    });
                }

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // ===== 7️⃣ Process Payment (simulate) =====
                bool paymentSuccess = await ProcessPaymentAsync(vm.PaymentMethod, total, customerName, customerEmail);
                order.Status = paymentSuccess ? "Paid" : "Failed";
                await _context.SaveChangesAsync();

                if (!paymentSuccess)
                    return Json(new { success = false, message = "Payment failed." });

                // ===== 8️⃣ Prepare confirmation =====
                var confirmationVm = new OrderConfirmationViewModel
                {
                    OrderId = order.Id,
                    CustomerName = customerName,
                    CustomerEmail = customerEmail,
                    ShippingMethod = order.ShippingMethod,
                    PaymentMethod = order.PaymentMethod,
                    Subtotal = order.Subtotal,
                    Shipping = order.Shipping,
                    Discount = productsDiscount,
                    PromoDiscount = promoDiscount,
                    Tax = order.Tax,
                    Total = order.Total,
                    CreatedAt = order.CreatedAt,
                    ShipFullName = shippingAddress.FullName,
                    ShipPhone = shippingAddress.Phone,
                    ShipAddress1 = shippingAddress.Address1,
                    ShipAddress2 = shippingAddress.Address2,
                    ShipCity = shippingAddress.City,
                    ShipState = shippingAddress.State,
                    ShipPostalCode = shippingAddress.PostalCode,
                    ShipCountry = shippingAddress.Country,
                    Items = order.CartItems.Select(i => new OrderItemViewModel
                    {
                        ProductId = i.ProductId,
                        ProductName = dbProducts[i.ProductId].Pname ?? "Product",
                        ImageUrl = dbProducts[i.ProductId].Pimage,
                        Quantity = i.Quantity,
                        Price = i.Price
                    }).ToList()
                };

                return Json(new { success = true, order = confirmationVm });
            }
            catch (DbUpdateException dbEx)
            {
                // Capture EF-specific errors
                return Json(new { success = false, message = "Database update error.", detail = dbEx.InnerException?.Message ?? dbEx.Message });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message, stack = ex.StackTrace });
            }
        }


        // Simulate payment processing
        private async Task<bool> ProcessPaymentAsync(string method, decimal amount, string name, string email)
        {
            await Task.Delay(500); // simulate
            return true;
        }






    }
}
