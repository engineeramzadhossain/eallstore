using System;
using System.Collections.Generic;
using EAllStoreMVC.Data;

namespace EAllStoreMVC.Models
{
    public class ProductDetailsViewModel
    {
        public Product Product { get; set; } = null!;
        public List<Product> RelatedProducts { get; set; } = new();
        public Dictionary<int, int> CartQuantities { get; set; } = new();
        // Add this for multiple images
        public List<string> ProductImages { get; set; } = new();
    }
}
