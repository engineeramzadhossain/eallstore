using System;
using System.Collections.Generic;

namespace EAllStoreMVC.Models
{
    public class OrderViewModel
    {
        public int Id { get; set; }            // PK
        public string? UserId { get; set; }    // Nullable for guest checkout
        public string ShippingMethod { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;

        public decimal Subtotal { get; set; }
        public decimal Shipping { get; set; }
        public decimal Discount { get; set; }
        public decimal PromoDiscount { get; set; }
        public decimal TotalSave => Discount + PromoDiscount;
        public decimal Tax { get; set; }
        public decimal Total { get; set; }

        // Shipping Address
        public string ShipFullName { get; set; } = string.Empty;
        public string ShipPhone { get; set; } = string.Empty;
        public string ShipAddress1 { get; set; } = string.Empty;
        public string ShipAddress2 { get; set; } = string.Empty;
        public string ShipCity { get; set; } = string.Empty;
        public string ShipState { get; set; } = string.Empty;
        public string ShipPostalCode { get; set; } = string.Empty;
        public string ShipCountry { get; set; } = string.Empty;

        // Cart / Order Items
        public List<OrderItemViewModel> CartItems { get; set; } = new();
    }
}