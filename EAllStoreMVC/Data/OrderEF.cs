using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EAllStoreMVC.Data
{
    [Table("Orders")]
    public class Order
    {
        [Key]
        public int Id { get; set; }

        public string UserId { get; set; } // FK to AspNetUsers (optional)
        public int ShippingAddressId { get; set; } // FK to ShippingAddresses

        public string ShippingMethod { get; set; }
        public string PaymentMethod { get; set; }
        public decimal Subtotal { get; set; }
        public decimal Shipping { get; set; }
        public decimal Discount { get; set; }
        public decimal Tax { get; set; }
        public decimal Total { get; set; }
        public string Status { get; set; } = "PendingPayment";
        // Navigation
        [ForeignKey("ShippingAddressId")]
        public ShippingAddress ShippingAddress { get; set; }

        public ICollection<OrderItem> CartItems { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

}
