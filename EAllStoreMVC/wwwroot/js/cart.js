document.addEventListener("DOMContentLoaded", () => {

    // -------------------------------
    // Helper: Update cart totals and header
    // -------------------------------
    const updateCartHeaderAndTotals = () => {
        const items = document.querySelectorAll(".cart-item");

        let totalQty = 0;
        let totalPrice = 0;
        let totalDPrice = 0;

        items.forEach(item => {
            const pid = parseInt(item.querySelector(".btn-qty-change")?.dataset.productId);
            const qty = parseInt(document.getElementById(`qty-${pid}`)?.textContent) || 0;

            const priceEl = item.querySelector(".cart-item-price");
            const price = parseFloat(priceEl?.dataset.price) || 0;
            const discountedPrice = parseFloat(priceEl?.dataset.discountedPrice) || price;

            totalQty += qty;
            totalPrice += qty * price;
            totalDPrice += qty * discountedPrice;
        });

        const save = totalPrice - totalDPrice;

        // Update cart count badge
        const cartCountEl = document.getElementById("cart-count");
        if (cartCountEl) {
            if (totalQty > 0) {
                cartCountEl.textContent = totalQty;
                cartCountEl.style.display = "inline-block";
            } else {
                cartCountEl.style.display = "none";
            }
        }

        // Update cart header text
        const totalItems = items.length;
        const cartHeaderSpan = document.querySelector(".cart-header span");
        if (cartHeaderSpan) {
            cartHeaderSpan.textContent = `${totalItems} item(s) in your cart`;
        }

        // Update cart summary
        const totalProductsEl = document.getElementById("total-products");
        const totalPriceEl = document.getElementById("total-price");
        const discountedPriceEl = document.getElementById("discounted-price");
        const savingsEl = document.getElementById("savings");

        if (totalProductsEl) totalProductsEl.textContent = `Total Products: ${totalQty}`;
        if (totalPriceEl) totalPriceEl.innerHTML = `Original Price: <span class="text-muted text-decoration-line-through">$${totalPrice.toFixed(2)}</span>`;
        if (discountedPriceEl) discountedPriceEl.innerHTML = `Discounted Price: <span class="fw-bold text-success">$${totalDPrice.toFixed(2)}</span>`;

        if (savingsEl) {
            if (save > 0) {
                savingsEl.innerHTML = `<span class="small text-danger">You save $${save.toFixed(2)}</span>`;
                savingsEl.style.display = "block";
            } else {
                savingsEl.style.display = "none";
            }
        }

        // Update checkout button
        const cartSummaryBtn = document.querySelector(".cart-summary .btn");
        if (cartSummaryBtn) {
            if (totalQty === 0) {
                cartSummaryBtn.textContent = "Continue Shopping";
                cartSummaryBtn.classList.remove("btn-success");
                cartSummaryBtn.classList.add("btn-primary");
                cartSummaryBtn.setAttribute("href", "/Home/Index");
            } else {
                cartSummaryBtn.textContent = "Proceed to Checkout";
                cartSummaryBtn.classList.remove("btn-primary");
                cartSummaryBtn.classList.add("btn-success");
                cartSummaryBtn.setAttribute("href", "/Checkout/Index");
            }
        }
    };

    // -------------------------------
    // Change quantity (+/-)
    // -------------------------------
    const changeQuantity = async (pid, change) => {
        const qtySpan = document.getElementById(`qty-${pid}`);
        if (!qtySpan) return;

        const currentQty = parseInt(qtySpan.textContent) || 0;
        const newQty = Math.max(0, currentQty + change);
        qtySpan.textContent = newQty;

        try {
            const res = await fetch("/Cart/UpdateQuantity", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ pid, change })
            });
            const data = await res.json();

            if (!data.success) {
                qtySpan.textContent = currentQty; // revert on failure
            } else {
                // Always update badge with totalCount from server
                if (typeof data.totalCount === "number") {
                    const cartCountEl = document.getElementById("cart-count");
                    if (cartCountEl) {
                        if (data.totalCount > 0) {
                            cartCountEl.textContent = data.totalCount;
                            cartCountEl.style.display = "inline-block";
                        } else {
                            cartCountEl.style.display = "none";
                        }
                    }
                }
            }
        } catch (err) {
            qtySpan.textContent = currentQty;
            console.error("UpdateQuantity error:", err);
        }

        updateCartHeaderAndTotals();
    };

    // -------------------------------
    // Remove single item
    // -------------------------------
    const removeItem = async (pid) => {
        try {
            const res = await fetch("/Cart/RemoveItem", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(pid)
            });
            const data = await res.json();
            if (data.success) {
                const itemEl = document.querySelector(`.btn-remove-item[data-product-id='${pid}']`)?.closest(".cart-item");
                if (itemEl) itemEl.remove();
                updateCartHeaderAndTotals();
            }
        } catch (err) {
            console.error("RemoveItem error:", err);
        }
    };

    // -------------------------------
    // Remove all items
    // -------------------------------
    const removeAll = async () => {
        try {
            const res = await fetch("/Cart/RemoveAll", { method: "POST" });
            const data = await res.json();
            if (data.success) {
                document.querySelectorAll(".cart-item").forEach(el => el.remove());
                updateCartHeaderAndTotals();
            }
        } catch (err) {
            console.error("RemoveAll error:", err);
        }
    };

    // -------------------------------
    // Merge session cart after login
    // -------------------------------
    const mergeCartAfterLogin = async () => {
        try {
            const res = await fetch("/Cart/OnLoginSuccess", {
                method: "POST",
                headers: { "Content-Type": "application/json" }
            });
            const data = await res.json();
            if (data.success) {
                location.reload(); // reload cart to sync session → DB
            }
        } catch (err) {
            console.error("Merge cart after login error:", err);
        }
    };

    // -------------------------------
    // Attach click events
    // -------------------------------
    document.body.addEventListener("click", (e) => {
        const btnQty = e.target.closest(".btn-qty-change");
        if (btnQty) {
            const pid = parseInt(btnQty.dataset.productId);
            const change = parseInt(btnQty.dataset.change);
            changeQuantity(pid, change);
            return;
        }

        const btnRemove = e.target.closest(".btn-remove-item");
        if (btnRemove) {
            const pid = parseInt(btnRemove.dataset.productId);
            removeItem(pid);
            return;
        }
    });

    const btnRemoveAll = document.getElementById("btn-remove-all");
    if (btnRemoveAll) btnRemoveAll.addEventListener("click", removeAll);

    // -------------------------------
    // Merge session cart if user just logged in
    // -------------------------------
    if (window.USER_JUST_LOGGED_IN) mergeCartAfterLogin();

    // Initial totals update
    updateCartHeaderAndTotals();
});
