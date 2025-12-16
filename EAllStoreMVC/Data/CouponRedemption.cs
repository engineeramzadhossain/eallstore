
namespace EAllStoreMVC.Data
{
    using System;
    using System.ComponentModel.DataAnnotations;
    using System.ComponentModel.DataAnnotations.Schema;

    namespace EAllStoreMVC.Data
    {
        [Table("CouponRedemptions")] // explicitly map to your table
        public class CouponRedemption
        {
            [Key]
            [Column("RedemptionId")]
            public int RedemptionId { get; set; }   // matches DB PK

            [Required]
            public int CouponId { get; set; }
            public Coupon Coupon { get; set; }

            public string UserId { get; set; }      // nullable in DB

            public int? OrderId { get; set; }       // nullable in DB

            [Required]
            public DateTime RedeemedAt { get; set; } = DateTime.UtcNow;
        }
    }

}
