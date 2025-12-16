using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace EAllStoreMVC.Models
{
    public class CheckoutViewModel
    {
        // ----- User Account -----
        public bool IsAuthenticated { get; set; }
        public string UserName { get; set; }
        public string Email { get; set; }

        // Optional phone (only for returning users)
        public string UserPhone { get; set; }

        // ----- Guest Info -----
        [Display(Name = "Full Name")]
        public string GuestName { get; set; }

        [EmailAddress]
        [Display(Name = "Email")]
        public string GuestEmail { get; set; }

        // ----- Shipping Address -----
        public List<ShippingAddress> SavedAddresses { get; set; } = new List<ShippingAddress>();

        [Display(Name = "Full Name")]
        public string ShipFullName { get; set; }

        [Display(Name = "Phone")]
        public string ShipPhone { get; set; }

        [Display(Name = "Address Line 1")]
        public string ShipAddress1 { get; set; }

        [Display(Name = "Address Line 2")]
        public string ShipAddress2 { get; set; }

        public string ShipCity { get; set; }
        public string ShipCounty { get; set; }
        public string ShipState { get; set; }
        public string ShipPostalCode { get; set; }
        public string ShipCountry { get; set; }

        public decimal? ShipLatitude { get; set; }
        public decimal? ShipLongitude { get; set; }

        // ----- Shipping & Payment -----
        public string ShippingOption { get; set; }
        public decimal ShippingAmount { get; set; }
        public string PaymentMethod { get; set; }

        // ----- Cart & Order Summary -----
        // Reuse CartViewModel instead of redefining items
        public CartViewModel Cart { get; set; } = new CartViewModel();

        public decimal Discount { get; set; }  // previously read-only, now assignable
        public decimal TotalSave { get; set; } // previously read-only, now assignable
        public string PromoCode { get; set; }
        public decimal TotalDiscountedPriceAfterPromo { get; set; } // previously read-only, now assignable
        public decimal EstimatedTax { get; set; } // previously read-only, now assignable
        public decimal EstimatedTotal { get; set; } // previously read-only, now assignable
        public decimal GuestCartKey { get; set; }

        


        // ----- Inner Classes -----
        public class ShippingAddress
        {
            public int Id { get; set; }
            public string FullName { get; set; }
            public string Phone { get; set; }
            public string Address1 { get; set; }
            public string Address2 { get; set; }
            public string City { get; set; }
            public string County { get; set; }
            public string State { get; set; }
            public string PostalCode { get; set; }
            public string Country { get; set; }
        }
    }
}
