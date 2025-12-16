document.addEventListener("DOMContentLoaded", () => {
    console.log("Layout JS: DOM fully loaded");

    const productContainer = document.getElementById("productContainer");
    const categorySelect = document.getElementById("categorySelect");
    const searchInput = document.getElementById("searchInput");
    const clearBtn = document.getElementById("clearBtn");

    const token = document.querySelector('input[name="__RequestVerificationToken"]')?.value;
    console.log("CSRF token found:", token ? "Yes" : "No");

    const loadProducts = (searchTerm = "", categoryId = "") => {
        console.log(`Calling loadProducts with searchTerm='${searchTerm}', categoryId='${categoryId}'`);
        fetch(`/Home/SearchProducts?searchTerm=${encodeURIComponent(searchTerm)}&categoryId=${encodeURIComponent(categoryId)}`)
            .then(res => {
                console.log("Fetch response status:", res.status);
                return res.text();
            })
            .then(html => {
                productContainer.innerHTML = html;
                console.log("Product container updated with new HTML");
                if (window.cartQuantity && typeof window.cartQuantity.attachQtyButtons === "function") {
                    window.cartQuantity.attachQtyButtons();
                }
            })
            .catch(err => console.error("Error loading products:", err));
    };

    const handleFilter = () => {
        const searchTerm = searchInput?.value.trim() || "";
        const categoryId = categorySelect?.value || "";
        console.log(`Filtering: searchTerm='${searchTerm}', categoryId='${categoryId}'`);
        loadProducts(searchTerm, categoryId);
    };

    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            console.log("Clear button clicked");
            if (searchInput) searchInput.value = "";
            if (categorySelect) categorySelect.value = "";
            if (productContainer) loadProducts();
            if (window.cartQuantity && typeof window.cartQuantity.updateCartCount === "function") {
                window.cartQuantity.updateCartCount();
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", handleFilter);
    }

    if (categorySelect) {
        categorySelect.addEventListener("change", handleFilter);
    }

    if (productContainer) loadProducts();

    if (window.cartQuantity && typeof window.cartQuantity.updateCartCount === "function") {
        window.cartQuantity.updateCartCount();
    }

    if (!document.getElementById("toastContainer")) {
        const toastDiv = document.createElement("div");
        toastDiv.id = "toastContainer";
        toastDiv.className = "toast-container position-fixed top-0 end-0 p-3";
        toastDiv.style.zIndex = "1060";
        document.body.appendChild(toastDiv);
        console.log("Toast container created");
    }

    // -------------------------------
    // MERGE SESSION CART AFTER LOGIN
    // -------------------------------
    if (window.USER_JUST_LOGGED_IN) {
        (async () => {
            try {
                const res = await fetch("/Cart/OnLoginSuccess", { method: "POST" });
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        // Update homepage product quantities
                        if (window.cartQuantity && typeof window.cartQuantity.initializeProductQuantities === "function") {
                            await window.cartQuantity.initializeProductQuantities();
                        }

                        // Update cart count badge
                        if (typeof data.totalCount === "number" && window.cartQuantity && typeof window.cartQuantity.updateCartCount === "function") {
                            window.cartQuantity.updateCartCount(data.totalCount);
                        }

                        // Refresh cart page if currently there
                        if (window.location.pathname.includes("/Cart")) {
                            const cartContainer = document.getElementById("cartContainer");
                            if (cartContainer) {
                                const cartPartial = await fetch("/Cart/_PartialCart");
                                if (cartPartial.ok) {
                                    cartContainer.innerHTML = await cartPartial.text();

                                    // Re-sync quantities after partial reload
                                    if (window.cartQuantity && typeof window.cartQuantity.initializeProductQuantities === "function") {
                                        await window.cartQuantity.initializeProductQuantities();
                                    }
                                }
                            }
                        }
                    }
                }
            } catch (err) {
                console.error("Merge cart after login error:", err);
            }
        })();
    }

});
