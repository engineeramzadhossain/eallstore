using EAllStoreMVC.Data;
using EAllStoreMVC.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;

var builder = WebApplication.CreateBuilder(args);

// Add your main app DbContext (if you have one, e.g., AppDbContext)
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Add Identity DbContext with custom ApplicationUser
builder.Services.AddDbContext<IdentityDbContextCustom>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Configure Identity to use ApplicationUser and IdentityDbContextCustom
builder.Services.AddIdentity<ApplicationUser, IdentityRole>()
    .AddEntityFrameworkStores<IdentityDbContextCustom>()
    .AddDefaultTokenProviders();

// Add distributed memory cache (required for session)
builder.Services.AddDistributedMemoryCache();

// Add MVC Controllers with Views
builder.Services.AddControllersWithViews();

// Add HttpContextAccessor for session/user access
builder.Services.AddHttpContextAccessor();

// Add session BEFORE builder.Build()
builder.Services.AddSession(options =>
{
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true; // essential for cookies sent even with privacy restrictions
    options.IdleTimeout = TimeSpan.FromMinutes(30); // session timeout
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseSession();

// Authentication & Authorization
app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();
