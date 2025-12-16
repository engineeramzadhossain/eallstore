using EAllStoreMVC.Data;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class CouponRedemptionViewModel
{
    [Key]
    public int RedemptionId { get; set; }

    [Required]
    public int CouponId { get; set; }

    [Required]
    public string UserId { get; set; } // Identity User Id

    [Required]
    public int OrderId { get; set; }

    public DateTime RedeemedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("CouponId")]
    public Coupon Coupon { get; set; }
}
