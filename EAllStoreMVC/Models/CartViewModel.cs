using System.Collections.Generic;

namespace EAllStoreMVC.Models
{
    // Reusable in CheckoutController
    public class CartViewModel
    {
        public List<CartItemViewModel> CartItems { get; set; } = new List<CartItemViewModel>();

        // Derived totals (calculated from CartItems)
        public int TotalQuantity => CartItems.Sum(x => x.Quantity);

        public decimal TotalPrice => CartItems.Sum(x => x.Price * x.Quantity);

        public decimal TotalDPrice => CartItems.Sum(x => x.DiscountedPrice * x.Quantity);

        public decimal Save => TotalPrice - TotalDPrice;

        // Optional promo discount
        public decimal PromoDiscount { get; set; } = 0m;
        public string PromoCode { get; set; }  // Track applied promo
        // Final after promo
        public decimal TotalAfterPromo => TotalDPrice - PromoDiscount;

        // Convenience methods
        public int Count() => CartItems.Count;
        public bool Any() => CartItems.Count > 0;
    }
}
