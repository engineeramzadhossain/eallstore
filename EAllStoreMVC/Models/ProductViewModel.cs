using EAllStoreMVC.Data;
using System;
using System.Collections.Generic;
namespace EAllStoreMVC.Models
{
    public class ProductViewModel
    {
        public int ProductId { get; set; }
        public string Pname { get; set; } = string.Empty;
        public string? Pcategory { get; set; }
        public string? ProductCon { get; set; }
        public string? SellMethod { get; set; }
        public string? Pimage { get; set; }
        public decimal Price { get; set; }          // From Pprice
        public decimal Discount { get; set; }       // From Discount
        public decimal DiscountedPrice => Price - (Price * Discount / 100);

        public int AvailableQuantity { get; set; }  // From Pquantity
        public int MinOrderQuantity { get; set; }   // From MinQunforOrder
    }
}
