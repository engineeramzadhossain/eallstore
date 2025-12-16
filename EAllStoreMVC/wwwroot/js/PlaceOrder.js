document.addEventListener("DOMContentLoaded", () => {
    const placeOrderBtn = document.getElementById("btn-place-order");
    const spinner = document.getElementById("checkoutSpinner");

    // ===== Helper: show toast messages =====
    const showToast = (message, type = "danger", duration = 4000) => {
        let toastContainer = document.getElementById("toast-container");
        if (!toastContainer) {
            toastContainer = document.createElement("div");
            toastContainer.id = "toast-container";
            toastContainer.style.position = "fixed";
            toastContainer.style.top = "1rem";
            toastContainer.style.right = "1rem";
            toastContainer.style.zIndex = "9999";
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement("div");
        toast.className = `toast align-items-center text-bg-${type} border-0 mb-2`;
        toast.role = "alert";
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Close"></button>
            </div>
        `;
        toastContainer.appendChild(toast);

        toast.querySelector(".btn-close")?.addEventListener("click", () => toast.remove());
        setTimeout(() => toast.remove(), duration);
    };

    if (!placeOrderBtn) return;

    placeOrderBtn.addEventListener("click", async () => {
        try {
            // ===== Disable button & show spinner =====
            placeOrderBtn.disabled = true;
            if (spinner) spinner.style.display = "inline-block";

            // ===== Collect cart data =====
            const cartItems = window.CartItems || [];
            if (!cartItems.length) {
                showToast("Your cart is empty. Please add items before placing an order.", "warning");
                placeOrderBtn.disabled = false;
                if (spinner) spinner.style.display = "none";
                return;
            }

            const totalPrice = window.CartTotalPrice || 0;
            const save = window.CartSave || 0;
            const promoDiscount = parseFloat(document.getElementById("appliedDiscount")?.value || "0");

            // ===== Build CheckoutViewModel =====
            const vm = {
                Cart: {
                    CartItems: cartItems.map(item => ({
                        ProductId: item.ProductId,
                        Quantity: item.Quantity,
                        Price: item.Price
                    })),
                    TotalPrice: totalPrice,
                    Save: save,
                    PromoDiscount: promoDiscount
                },
                UserName: document.getElementById("txtUserName")?.value || "",
                Email: document.getElementById("txtEmail")?.value || "",
                GuestName: document.getElementById("txtGuestName")?.value || "",
                GuestEmail: document.getElementById("txtGuestEmail")?.value || "",
                ShippingOption: document.querySelector('input[name="shippingOption"]:checked')?.value || "",
                PaymentMethod: document.querySelector('input[name="paymentMethod"]:checked')?.value || "",
                ShipFullName: document.getElementById("txtShipFullName")?.value || "",
                ShipPhone: document.getElementById("txtShipPhone")?.value || "",
                ShipAddress1: document.getElementById("ship_address1")?.value || "",
                ShipAddress2: document.getElementById("ship_address2")?.value || "",
                ShipCity: document.getElementById("ship_city")?.value || "",
                ShipState: document.getElementById("ship_state")?.value || "",
                ShipPostalCode: document.getElementById("ship_postal")?.value || "",
                ShipCountry: document.getElementById("ship_country")?.value || ""
            };

            // ===== Validate required fields =====
            const requiredFields = [
                { value: vm.UserName, name: "Full Name", selector: '#txtUserName' },
                { value: vm.Email, name: "Email", selector: '#txtEmail' },
                { value: vm.ShipFullName, name: "Shipping Full Name", selector: '#txtShipFullName' },
                { value: vm.ShipPhone, name: "Phone", selector: '#txtShipPhone' },
                { value: vm.ShipAddress1, name: "Address Line 1", selector: '#ship_address1' },
                { value: vm.ShipCity, name: "City", selector: '#ship_city' },
                { value: vm.ShipState, name: "State/Region", selector: '#ship_state' },
                { value: vm.ShipPostalCode, name: "Postal Code", selector: '#ship_postal' },
                { value: vm.ShipCountry, name: "Country", selector: '#ship_country' },
                { value: vm.ShippingOption, name: "Shipping Option", selector: 'input[name="shippingOption"]' },
                { value: vm.PaymentMethod, name: "Payment Method", selector: 'input[name="paymentMethod"]' }
            ];

            const missingFields = requiredFields.filter(f => !f.value || f.value.trim() === "");

            // Clear previous highlights
            requiredFields.forEach(f => {
                const el = document.querySelector(f.selector);
                if (el) el.style.border = "";
            });

            if (missingFields.length > 0) {
                const names = missingFields.map(f => f.name).join(", ");
                showToast(`Please fill in required fields: ${names}`, "warning");
                missingFields.forEach(f => {
                    const el = document.querySelector(f.selector);
                    if (el) {
                        el.style.border = "2px solid red";
                        el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                });
                placeOrderBtn.disabled = false;
                if (spinner) spinner.style.display = "none";
                return;
            }

            console.log("Placing order VM:", vm);

            // ===== Call backend =====
            const response = await fetch("/Checkout/PlaceOrder", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(vm)
            });

            const result = await response.json();

            if (!result.success) {
                showToast(result.message || "Failed to place order. Please try again.", "danger");
                placeOrderBtn.disabled = false;
                if (spinner) spinner.style.display = "none";
                return;
            }

            // ===== Redirect to confirmation =====
            const orderId = result.order?.OrderId ?? result.order?.orderId;
            if (!orderId) throw new Error("Order ID not returned from server.");

            window.location.href = `/Checkout/Confirmation/${orderId}`;
        }
        catch (err) {
            console.error(err);
            showToast("An error occurred while placing the order. Please try again.", "danger");
            placeOrderBtn.disabled = false;
            if (spinner) spinner.style.display = "none";
        }
    });
});
