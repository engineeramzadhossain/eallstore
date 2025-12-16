using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EAllStoreMVC.Data
{
    [Table("ACProductTable")]
    public class Product
    {
        [Key]
        public int ProductId { get; set; }

        // Optional strings: use string?
        public string? Pname { get; set; }
        public string? Pcategory { get; set; }
        public string? ProductCon { get; set; }
        public string? SellMethod { get; set; }
        public string? Pimage { get; set; }
        public string? Ppunit { get; set; }

        // Optional numbers: use int? or decimal?
        public int? Pquantity { get; set; }
        public decimal? Discount { get; set; }
        public decimal? Pprice { get; set; }

        // Changed to nullable int to avoid null exceptions
        public int? MinQunforOrder { get; set; }

        // Changed to nullable int since this column contains nulls in DB
        public int? CategoryId { get; set; }

        // Make sure Discount and Pprice are not null before calculating
        [NotMapped]
        public decimal DiscountedPrice =>
            (Pprice ?? 0) - (Pprice ?? 0) * (Discount ?? 0) / 100;
    }
}
