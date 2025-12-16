using EAllStoreMVC.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace EAllStoreMVC.Data
{
    public class IdentityDbContextCustom : IdentityDbContext<ApplicationUser>
    {
        public IdentityDbContextCustom(DbContextOptions<IdentityDbContextCustom> options)
            : base(options)
        {
        }
    }
}

