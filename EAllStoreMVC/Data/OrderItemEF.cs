using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EAllStoreMVC.Data
{
    // ----- OrderItem Entity -----
    [Table("OrderItems")]
    public class OrderItem
    {
        [Key]
        public int Id { get; set; }

        public int OrderId { get; set; } // FK to Orders
        public int ProductId { get; set; } // FK to Products
        public int Quantity { get; set; }
        public decimal Price { get; set; }

        // Navigation
        [ForeignKey("OrderId")]
        public Order Order { get; set; }

        [ForeignKey("ProductId")]
        public Product Product { get; set; }
    }
}
