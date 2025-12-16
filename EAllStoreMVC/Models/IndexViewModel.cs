using EAllStoreMVC.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace EAllStoreMVC.Models
{
    public class IndexViewModel
    {
        public List<Product> Products { get; set; } = new();
        public List<Category> Categories { get; set; } = new();  // Changed from List<string> to List<Category>

        public Dictionary<int, int> CartQuantities { get; set; } = new Dictionary<int, int>();


        // Search and category selected from query string
        public string SearchText { get; set; }
        public string SelectedCategory { get; set; }

        // Ads for each side
        public List<GoogleAdsT> GoogleAds { get; set; } = new();
        public List<AmazonAdsL> AmazonAds { get; set; } = new();
        public List<WalmartAdsR> WalmartAds { get; set; } = new();
        public List<AliExpressAdB> AliExpressAds { get; set; } = new();
      
    }
}
