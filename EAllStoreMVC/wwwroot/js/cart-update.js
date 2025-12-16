(() => {
    // Safe DOM ready run
    const run = () => {
        // Update the cart count badge in layout
        function updateCartCount(serverCount) {
            const cartCountElem = document.getElementById('cart-count');
            if (!cartCountElem) return;
            const count = typeof serverCount === 'number' ? serverCount : 0;
            if (count > 0) {
                cartCountElem.style.display = 'inline-block';
                cartCountElem.textContent = count;
            } else {
                cartCountElem.style.display = 'none';
                cartCountElem.textContent = '0';
            }
        }

        // Toggle highlight class on product card
        function toggleProductHighlight(productId, quantity) {
            if (!productId) return;
            const productCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
            if (!productCard) return;
            if (quantity > 0) productCard.classList.add("in-cart");
            else productCard.classList.remove("in-cart");
        }

        // Load initial quantities for all product cards (calls GET /Cart/GetProductQuantity)
        async function initializeProductQuantities() {
            const productCards = document.querySelectorAll(".product-card[data-product-id]");
            if (!productCards.length) return;
            for (const card of productCards) {
                const pid = parseInt(card.dataset.productId);
                if (!pid || isNaN(pid)) continue;
                try {
                    const res = await fetch(`/Cart/GetProductQuantity?productId=${pid}`);
                    if (!res.ok) continue;
                    const data = await res.json();
                    const qty = Number.isInteger(data.quantity) ? data.quantity : 0;
                    const qtySpan = document.getElementById(`qty-${pid}`);
                    if (qtySpan) qtySpan.innerText = qty;
                    toggleProductHighlight(pid, qty);
                } catch (err) {
                    console.error("Error fetching product quantity for", pid, err);
                }
            }
        }

        // Send update to server to change quantity for a product (optimistic UI)
        async function updateQuantityRequest(productId, change, revertCallback) {
            try {
                const res = await fetch("/Cart/UpdateQuantity", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ pid: productId, change })
                });

                if (!res.ok) {
                    // Server returned an error -> revert UI
                    revertCallback && revertCallback();
                    return null;
                }

                const data = await res.json();
                if (!data || !data.success) {
                    revertCallback && revertCallback();
                    return null;
                }

                // update cart count badge if server gave totalCount
                if (typeof data.totalCount === "number") updateCartCount(data.totalCount);

                return data;
            } catch (err) {
                revertCallback && revertCallback();
                console.error("UpdateQuantity fetch error:", err);
                return null;
            }
        }

        // Event delegation: quantity +/- buttons on product cards
        document.addEventListener("click", async (e) => {
            const button = e.target.closest(".btn-qty-change");
            if (!button) return;

            // Ensure button does not submit form accidentally
            if (button.tagName.toLowerCase() === 'button' && !button.hasAttribute('type')) {
                button.setAttribute('type', 'button');
            }

            const pid = parseInt(button.dataset.productId);
            const change = parseInt(button.dataset.change);
            if (!pid || isNaN(pid) || isNaN(change)) return;

            const qtySpan = document.getElementById(`qty-${pid}`);
            const currentQty = qtySpan ? (parseInt(qtySpan.innerText) || 0) : 0;
            const newQty = Math.max(0, currentQty + change);

            // optimistic UI
            if (qtySpan) qtySpan.innerText = newQty;
            toggleProductHighlight(pid, newQty);

            // revert callback if server fails
            const revert = () => {
                if (qtySpan) qtySpan.innerText = currentQty;
                toggleProductHighlight(pid, currentQty);
            };

            const server = await updateQuantityRequest(pid, change, revert);
            // if server returns null, revert already handled
            // else keep optimistic UI (we could also sync exact quantity from server if desired)
        });

        // Remove item (on product listing there may be remove actions too)
        document.addEventListener("click", async (e) => {
            const button = e.target.closest(".btn-remove-item");
            if (!button) return;

            const pid = parseInt(button.dataset.productId);
            if (!pid || isNaN(pid)) return;

            // disable UI while request in flight
            button.disabled = true;

            try {
                const res = await fetch("/Cart/RemoveItem", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(pid) // controller expects raw int in body
                });

                if (!res.ok) {
                    console.error("RemoveItem failed", res.statusText);
                    button.disabled = false;
                    return;
                }

                const data = await res.json();
                if (data && data.success && typeof data.totalCount === "number") {
                    updateCartCount(data.totalCount);
                    // reset local product UI
                    const qtySpan = document.getElementById(`qty-${pid}`);
                    if (qtySpan) qtySpan.innerText = 0;
                    toggleProductHighlight(pid, 0);
                }
            } catch (err) {
                console.error("RemoveItem error:", err);
            } finally {
                button.disabled = false;
            }
        });

        // Fetch initial total cart count (for badge)
        (async () => {
            try {
                const r = await fetch('/Cart/CartCount');
                if (r.ok) {
                    const d = await r.json();
                    updateCartCount(d.count);
                }
            } catch (err) {
                console.error("Error fetching cart count:", err);
            }
        })();

        // initial load of quantities
        initializeProductQuantities();
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", run);
    } else {
        run(); // already ready
    }
})();
