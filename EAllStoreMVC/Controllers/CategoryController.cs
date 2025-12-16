// File: Controllers/CategoryController.cs

using EAllStoreMVC.Data;
using Microsoft.AspNetCore.Mvc;
using System.Linq;

namespace EAllStoreMVC.Controllers
{
    public class CategoryController : Controller
    {
        private readonly AppDbContext _context;

        public CategoryController(AppDbContext context)
        {
            _context = context;
        }

        // GET: /Category
        public IActionResult Index()
        {
            var categories = _context.Categories.ToList();
            return View(categories);
        }

        // POST: /Category/Add
        [HttpPost]
        public IActionResult Add(Category category)
        {
            if (_context.Categories.Any(c => c.CategoryName == category.CategoryName))
            {
                TempData["Message"] = "This category already exists.";
            }
            else
            {
                _context.Categories.Add(category);
                _context.SaveChanges();
                TempData["Message"] = "Category added successfully.";
            }
            return RedirectToAction("Index");
        }

        // POST: /Category/Delete/5
        [HttpPost]
        public IActionResult Delete(int id)
        {
            var category = _context.Categories.Find(id);
            if (category != null)
            {
                _context.Categories.Remove(category);
                _context.SaveChanges();
                TempData["Message"] = "Category deleted successfully.";
            }
            return RedirectToAction("Index");
        }

        // POST: /Category/Update
        [HttpPost]
        public IActionResult Update(Category category)
        {
            var existing = _context.Categories.Find(category.CategoryId);
            if (existing != null)
            {
                existing.CategoryName = category.CategoryName;
                _context.SaveChanges();
                TempData["Message"] = "Category updated.";
            }
            return RedirectToAction("Index");
        }
    }
}
