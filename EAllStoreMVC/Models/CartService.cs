using EAllStoreMVC.Data;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace EAllStoreMVC.Models
{
    public class CartService
    {
        private readonly AppDbContext _context;

        public CartService(AppDbContext context)
        {
            _context = context;
        }

        // ===== Helper: stable CartId cookie =====
        private string GetCartId(HttpContext httpContext)
        {
            if (httpContext == null) return null;

            var cartId = httpContext.Request.Cookies["CartId"];
            if (string.IsNullOrEmpty(cartId))
            {
                cartId = Guid.NewGuid().ToString();
                httpContext.Response.Cookies.Append("CartId", cartId, new CookieOptions
                {
                    HttpOnly = true,
                    IsEssential = true,
                    Expires = DateTimeOffset.UtcNow.AddDays(30)
                });
            }

            return cartId;
        }

        // ===== Add or Update Quantity =====
        public async Task<dynamic> UpdateQuantity(HttpContext httpContext, ISession session, string userId, string guestCartKey, int productId, int change)
        {
            string cartId = string.IsNullOrEmpty(userId) ? guestCartKey ?? GetCartId(httpContext) : null;

            if (string.IsNullOrEmpty(userId))
            {
                var cartItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.SessionId == cartId && c.ProductId == productId);

                if (cartItem == null && change > 0)
                {
                    cartItem = new CartItem
                    {
                        SessionId = cartId,
                        ProductId = productId,
                        Quantity = change,
                        DateAdded = DateTime.Now
                    };
                    _context.CartItems.Add(cartItem);
                }
                else if (cartItem != null)
                {
                    cartItem.Quantity = Math.Max(cartItem.Quantity + change, 0);
                    if (cartItem.Quantity == 0)
                        _context.CartItems.Remove(cartItem);
                }

                await _context.SaveChangesAsync();

                int updatedQty = cartItem?.Quantity ?? 0;
                int totalCount = await _context.CartItems
                    .Where(c => c.SessionId == cartId)
                    .SumAsync(c => c.Quantity);

                return new { success = true, productId, quantity = updatedQty, totalCount };
            }
            else
            {
                // When user is authenticated, ensure session cart merged into DB first
                await MergeSessionCartToDb(httpContext, session, userId, guestCartKey);

                var cartItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == productId);

                if (cartItem == null && change > 0)
                {
                    cartItem = new CartItem
                    {
                        UserId = userId,
                        ProductId = productId,
                        Quantity = change
                    };
                    _context.CartItems.Add(cartItem);
                }
                else if (cartItem != null)
                {
                    cartItem.Quantity = Math.Max(cartItem.Quantity + change, 0);
                    if (cartItem.Quantity == 0)
                        _context.CartItems.Remove(cartItem);
                }

                await _context.SaveChangesAsync();

                int updatedQty = cartItem?.Quantity ?? 0;
                int totalCount = await _context.CartItems
                    .Where(c => c.UserId == userId)
                    .SumAsync(c => c.Quantity);

                return new { success = true, productId, quantity = updatedQty, totalCount };
            }
        }

        // ===== Get Cart Count =====
        public async Task<int> GetCartCount(HttpContext httpContext, ISession session, string userId, string guestCartKey)
        {
            string cartId = string.IsNullOrEmpty(userId) ? guestCartKey ?? GetCartId(httpContext) : null;

            if (string.IsNullOrEmpty(userId))
            {
                return await _context.CartItems
                    .Where(c => c.SessionId == cartId)
                    .SumAsync(c => c.Quantity);
            }
            else
            {
                await MergeSessionCartToDb(httpContext, session, userId, guestCartKey);
                return await _context.CartItems
                    .Where(c => c.UserId == userId)
                    .SumAsync(c => c.Quantity);
            }
        }

        // ===== Remove Single Item =====
        public async Task<int> RemoveItem(HttpContext httpContext, ISession session, string userId, string guestCartKey, int productId)
        {
            string cartId = string.IsNullOrEmpty(userId) ? guestCartKey ?? GetCartId(httpContext) : null;

            CartItem cartItem;

            if (string.IsNullOrEmpty(userId))
            {
                cartItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.SessionId == cartId && c.ProductId == productId);
            }
            else
            {
                await MergeSessionCartToDb(httpContext, session, userId, guestCartKey);
                cartItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == productId);
            }

            if (cartItem != null)
            {
                _context.CartItems.Remove(cartItem);
                await _context.SaveChangesAsync();
            }

            return string.IsNullOrEmpty(userId)
                ? await _context.CartItems.Where(c => c.SessionId == cartId).SumAsync(c => c.Quantity)
                : await _context.CartItems.Where(c => c.UserId == userId).SumAsync(c => c.Quantity);
        }

        // ===== Remove All Items =====
        public async Task RemoveAll(HttpContext httpContext, ISession session, string userId, string guestCartKey)
        {
            string cartId = string.IsNullOrEmpty(userId) ? guestCartKey ?? GetCartId(httpContext) : null;
            List<CartItem> items;

            if (string.IsNullOrEmpty(userId))
            {
                items = await _context.CartItems.Where(c => c.SessionId == cartId).ToListAsync();
            }
            else
            {
                await MergeSessionCartToDb(httpContext, session, userId, guestCartKey);
                items = await _context.CartItems.Where(c => c.UserId == userId).ToListAsync();
            }

            if (items.Any())
            {
                _context.CartItems.RemoveRange(items);
                await _context.SaveChangesAsync();
            }
        }

        // ===== Get Product Quantity =====
        public async Task<int> GetProductQuantity(HttpContext httpContext, ISession session, string userId, string guestCartKey, int productId)
        {
            string cartId = string.IsNullOrEmpty(userId) ? guestCartKey ?? GetCartId(httpContext) : null;

            if (string.IsNullOrEmpty(userId))
            {
                var cartItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.SessionId == cartId && c.ProductId == productId);

                int quantity = cartItem?.Quantity ?? 0;
                Console.WriteLine($"[Guest Cart] ProductId={productId}, SessionId={cartId}, Quantity={quantity}");
                return quantity;
            }
            else
            {
                await MergeSessionCartToDb(httpContext, session, userId, guestCartKey);
                var cartItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == productId);

                int quantity = cartItem?.Quantity ?? 0;
                Console.WriteLine($"[User Cart] ProductId={productId}, UserId={userId}, Quantity={quantity}");
                return quantity;
            }
        }

        // ===== Get Cart Items =====
        public async Task<List<CartItemViewModel>> GetCartItems(HttpContext httpContext, ISession session, string userId, string guestCartKey, IUrlHelper url)
        {
            string cartId = string.IsNullOrEmpty(userId) ? guestCartKey ?? GetCartId(httpContext) : null;
            List<CartItem> cartItems;

            if (string.IsNullOrEmpty(userId))
            {
                cartItems = await _context.CartItems
                    .Where(c => c.SessionId == cartId)
                    .Include(c => c.Product)
                    .AsNoTracking()
                    .ToListAsync();
            }
            else
            {
                await MergeSessionCartToDb(httpContext, session, userId, guestCartKey);
                cartItems = await _context.CartItems
                    .Where(c => c.UserId == userId)
                    .Include(c => c.Product)
                    .AsNoTracking()
                    .ToListAsync();
            }

            return cartItems
                .Where(c => c.Product != null)
                .Select(c =>
                {
                    decimal originalPrice = c.Product?.Pprice ?? 0m;
                    decimal discounted = c.Product?.DiscountedPrice ?? 0m;
                    if (discounted <= 0m || discounted > originalPrice)
                        discounted = originalPrice;

                    return new CartItemViewModel
                    {
                        ProductId = c.ProductId,
                        ProductName = c.Product?.Pname ?? string.Empty,
                        Quantity = c.Quantity,
                        Price = originalPrice,
                        DiscountedPrice = discounted,
                        ImageUrl = url.Content("~/AllImages/" + (c.Product?.Pimage ?? "no-image.png"))
                    };
                }).ToList();
        }

        // ===== Get Cart View =====
        public async Task<CartViewModel> GetCart(HttpContext httpContext, ISession session, string userId, string guestCartKey, IUrlHelper url)
        {
            var items = await GetCartItems(httpContext, session, userId, guestCartKey, url);
            return new CartViewModel { CartItems = items, PromoDiscount = 0m };
        }

        // ===== Merge Guest Cart into Logged-in User =====
        public async Task MergeSessionCartToDb(HttpContext httpContext, ISession session, string userId, string guestCartKey = null)
        {
            if (httpContext == null || string.IsNullOrEmpty(userId)) return;

            // Use provided guestCartKey, then session["GuestCartKey"], then cookie fallback
            string cartId = guestCartKey ?? session?.GetString("GuestCartKey") ?? GetCartId(httpContext);
            if (string.IsNullOrEmpty(cartId)) return;

            var guestCart = await _context.CartItems.Where(c => c.SessionId == cartId).ToListAsync();
            if (!guestCart.Any()) return;

            var userCart = await _context.CartItems.Where(c => c.UserId == userId).ToListAsync();

            foreach (var item in guestCart)
            {
                var existing = userCart.FirstOrDefault(c => c.ProductId == item.ProductId);
                if (existing == null)
                {
                    item.UserId = userId;
                    item.SessionId = null;
                }
                else
                {
                    existing.Quantity += item.Quantity;
                    _context.CartItems.Remove(item);
                }
            }

            await _context.SaveChangesAsync();

            // Clear guest session key and guest cookie to avoid double-merge later
            try { session?.Remove("GuestCartKey"); } catch { }
            try { httpContext.Response.Cookies.Delete("CartId"); } catch { }
        }
    }
}
