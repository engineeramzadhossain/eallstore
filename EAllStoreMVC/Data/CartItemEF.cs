using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EAllStoreMVC.Data
{
    [Table("CartItems")]
    public class CartItem
    {
        [Key]
        public int CartItemId { get; set; }

        // Nullable to match DB
        public string? UserId { get; set; }

        public string? SessionId { get; set; }

        [Required]
        public int ProductId { get; set; }

        [Required]
        public int Quantity { get; set; }

        public DateTime? DateAdded { get; set; } = DateTime.Now;

        [ForeignKey(nameof(ProductId))]
        public Product? Product { get; set; }

        // ===== Extra properties for display only =====
        [NotMapped]
        public string ProductName { get; set; } = string.Empty;

        [NotMapped]
        public decimal Price { get; set; }
       

        [NotMapped]
        public string ImageUrl { get; set; } = string.Empty;
    }
}
