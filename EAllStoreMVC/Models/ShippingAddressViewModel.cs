using System;
using System.ComponentModel.DataAnnotations;

namespace EAllStoreMVC.Models
{
    public class ShippingAddressViewModel
    {
        public int Id { get; set; }  // PK

        [Display(Name = "Full Name")]
        public string FullName { get; set; }

        [Display(Name = "Address Line 1")]
        public string Address1 { get; set; }

        [Display(Name = "Address Line 2")]
        public string Address2 { get; set; }

        [Display(Name = "City")]
        public string City { get; set; }
        [Display(Name = "County")]
        public string County { get; set; }

        [Display(Name = "State/Region")]
        public string State { get; set; }

        [Display(Name = "Postal Code")]
        public string PostalCode { get; set; }

        [Display(Name = "Country")]
        public string Country { get; set; }

        [Display(Name = "Phone")]
        public string Phone { get; set; }

        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }

        // Optional FK to AspNetUsers
        public string UserId { get; set; }
    }
}


