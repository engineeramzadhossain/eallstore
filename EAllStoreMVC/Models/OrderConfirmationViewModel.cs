using System;
using System.Collections.Generic;

namespace EAllStoreMVC.Models
{
    public class OrderConfirmationViewModel
    {
        // Order Info
        public int OrderId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string CustomerEmail { get; set; } = string.Empty;
        public string ShippingMethod { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public decimal Subtotal { get; set; }
        public decimal Shipping { get; set; }
        public decimal Discount { get; set; }
        public decimal PromoDiscount { get; set; }
        public decimal TotalSave => Discount + PromoDiscount;
        public decimal Tax { get; set; }
        public decimal Total { get; set; }
        public DateTime CreatedAt { get; set; }

        // Shipping Address
        public string ShipFullName { get; set; } = string.Empty;
        public string ShipPhone { get; set; } = string.Empty;
        public string ShipAddress1 { get; set; } = string.Empty;
        public string ShipAddress2 { get; set; } = string.Empty;
        public string ShipCity { get; set; } = string.Empty;
        public string ShipState { get; set; } = string.Empty;
        public string ShipPostalCode { get; set; } = string.Empty;
        public string ShipCountry { get; set; } = string.Empty;

        // Ordered Items
        public List<OrderItemViewModel> Items { get; set; } = new();
        public string? InvoicePdfPath { get; set; } // optional PDF path
    }
}
