using EAllStoreMVC.Data.EAllStoreMVC.Data;
using EAllStoreMVC.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace EAllStoreMVC.Data
{
    public class AppDbContext : IdentityDbContext<IdentityUser>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<AmazonAdsL> AmazonAds { get; set; }
        public DbSet<WalmartAdsR> WalmartAds { get; set; }
        public DbSet<AliExpressAdB> AliExpressAds { get; set; }
        public DbSet<GoogleAdsT> GoogleAds { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<ShippingAddress> ShippingAddresses { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Coupon> Coupons { get; set; }
        public DbSet<CouponRedemption> CouponRedemptions { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Unique coupon code
            builder.Entity<Coupon>()
                   .HasIndex(c => c.Code)
                   .IsUnique();

            // Relationships
            builder.Entity<CouponRedemption>()
                   .HasOne(r => r.Coupon)
                   .WithMany(c => c.Redemptions)
                   .HasForeignKey(r => r.CouponId);

            // ===== Nullable UserId FK for CartItem =====
            builder.Entity<CartItem>()
                   .HasOne<IdentityUser>()          // Identity user type
                   .WithMany()
                   .HasForeignKey(c => c.UserId)
                   .IsRequired(false)               // allows null
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
