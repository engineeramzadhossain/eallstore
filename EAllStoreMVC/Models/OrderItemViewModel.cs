using System;
using System.Collections.Generic;

namespace EAllStoreMVC.Models
{
    public class OrderItemViewModel
    {
        public int Id { get; set; }            // PK in order context
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }     // Price per unit
        public decimal TotalPrice => Price * Quantity;
    }
}
