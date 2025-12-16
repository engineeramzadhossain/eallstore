using EAllStoreMVC.Data.EAllStoreMVC.Data;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EAllStoreMVC.Data
{

    [Table("Coupons")]
    public class Coupon
    {
        public int CouponId { get; set; }

        [Required]
        [MaxLength(50)]
        public string Code { get; set; }   // e.g., "SUMMER20"

        [Required]
        public string DiscountType { get; set; } // "Percentage" or "Fixed"

        [Required]
        public decimal DiscountValue { get; set; } // e.g., 20% or $5

        public bool IsActive { get; set; } = true;
        public DateTime? ExpiryDate { get; set; }
        public ICollection<CouponRedemption> Redemptions { get; set; } = new List<CouponRedemption>();

    }
}
