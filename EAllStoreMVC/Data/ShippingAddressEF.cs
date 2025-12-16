using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EAllStoreMVC.Data
{
    [Table("ShippingAddresses")]
    public class ShippingAddress
    {
        [Key]
        public int Id { get; set; }

        public string FullName { get; set; }
        public string Address1 { get; set; }
        public string Address2 { get; set; }
        public string City { get; set; }
        public string County { get; set; }
        public string State { get; set; }
        public string PostalCode { get; set; }
        public string Country { get; set; }
        public string Phone { get; set; }
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }

        // Optional FK to AspNetUsers
        public string UserId { get; set; }

        // Navigation
        public ICollection<Order> Orders { get; set; }
    }

}
