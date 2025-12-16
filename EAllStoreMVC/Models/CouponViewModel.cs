using EAllStoreMVC.Data;
using EAllStoreMVC.Data.EAllStoreMVC.Data;
using System.ComponentModel.DataAnnotations;

public class CouponViewModel
{
    [Key]
    public int CouponId { get; set; }

    [Required]
    [MaxLength(50)]
    public string Code { get; set; }

    [Required]
    [MaxLength(100)]
    public string Title { get; set; }

    public string Description { get; set; }

    [Required]
    [MaxLength(20)]
    public string DiscountType { get; set; } // "Percentage" or "Fixed"

    [Required]
    public decimal DiscountValue { get; set; }

    public decimal? MinOrderAmount { get; set; }

    public int? MaxRedemptions { get; set; }
    public int? MaxRedemptionsPerUser { get; set; }

    public DateTime StartDate { get; set; }
    public DateTime ExpiryDate { get; set; }

    public bool IsActive { get; set; } = true;

    // Navigation property
    public ICollection<CouponRedemption> Redemptions { get; set; }
}
