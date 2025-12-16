using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EAllStoreMVC.Data
{
    [Table("AliexpressPtable")]
    public class AliExpressAdB
    {
        [Key]
        public int Pid { get; set; }

        public string Pimage { get; set; }

        public string PredirectionLink { get; set; }

        public string ShopNow { get; set; }  // Optional if just a static label
    }
}
