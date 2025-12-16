document.addEventListener("DOMContentLoaded", async () => {
    // ==========================
    // INITIAL SETUP
    // ==========================
    let currentStep = 1;               // Tracks current checkout step
    const maxStep = 5;                 // Total steps
    const form = document.getElementById("checkout-form");

    // Step progress elements
    const progress = document.getElementById("co-progress");
    const steps = Array.from(document.querySelectorAll(".co-step"));

    // Navigation buttons
    const btnPrev = document.getElementById("btn-prev");
    const btnNext = document.getElementById("btn-next");
    const btnPlace = document.getElementById("btn-place-order");

    // Totals
    const elSubtotal = document.getElementById("subtotalValue");
    const elDSubtotal = document.getElementById("subtotalDValue");
    const elShipping = document.getElementById("shipping");
    const elDiscount = document.getElementById("discountValue");
    const elPromoDiscount = document.getElementById("promoDiscountValue");
    const elTax = document.getElementById("taxValue");
    const elTotal = document.getElementById("totalValue");

    // Shipping fields
    const shipFullName = document.getElementById("ship_fullname");
    const shipPhone = document.getElementById("ship_phone");
    const shipAddress1 = document.getElementById("ship_address1");
    const shipAddress2 = document.getElementById("ship_address2");
    const shipCity = document.getElementById("ship_city");
    const shipCounty = document.getElementById("ship_county");
    const shipState = document.getElementById("ship_state");
    const shipPostal = document.getElementById("ship_postal");
    const shipCountry = document.getElementById("ship_country");

    // ==========================
    // HELPER FUNCTIONS
    // ==========================
    const parseMoney = (text) => parseFloat((text || "0").toString().replace(/[^0-9.]/g, "")) || 0;
    const fmt = (n) => `$${(Math.round(n * 100) / 100).toFixed(2)}`;

    // ==========================
    // STEP NAVIGATION
    // ==========================
    function setStep(step) {
        currentStep = Math.min(Math.max(1, step), maxStep);
        steps.forEach(s => s.style.display = (parseInt(s.dataset.step) === currentStep ? "block" : "none"));

        btnPrev.disabled = currentStep === 1;
        btnNext.classList.toggle("d-none", currentStep === maxStep);
        btnPlace.classList.toggle("d-none", currentStep !== maxStep);

        progress.dataset.currentStep = currentStep;
        Array.from(progress.querySelectorAll("li")).forEach(li => {
            const s = parseInt(li.dataset.step);
            li.classList.toggle("active", s <= currentStep);
        });

        // Update review info
        if (currentStep === 5) {
            updateShippingReview();
            updatePaymentReview();
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // ==========================
    // TOTALS & TAX
    // ==========================
    function recalcTax(discountedSubtotalVal, shippingVal) {
        const discountedSubtotal = parseMoney(discountedSubtotalVal);
        const shipping = parseMoney(shippingVal);

        const selectedCountry = shipCountry.value?.trim() || '';
        const isShippingTaxable = selectedCountry !== 'United States';

        const taxableAmount = discountedSubtotal + (isShippingTaxable ? shipping : 0);
        const tax = parseFloat((taxableAmount * 0.05).toFixed(2)); // 5% tax

        elTax.textContent = fmt(tax);
        return tax;
    }

    function recalcTotals(discountedSubtotalVal, shippingVal, taxVal) {
        const discountedSubtotal = parseMoney(discountedSubtotalVal);
        const shipping = parseMoney(shippingVal);
        const tax = parseMoney(taxVal);

        const total = discountedSubtotal + shipping + tax;
        elTotal.textContent = fmt(total);
    }

    // Initial calculation on load
    const initialTax = recalcTax(elDSubtotal.textContent, elShipping.textContent);
    recalcTotals(elDSubtotal.textContent, elShipping.textContent, initialTax);

    // ==========================
    // STEP VALIDATION
    // ==========================
    function validateStep(step) {
        if (step === 1) {
            const guestName = document.getElementById("guest_name");
            const guestEmail = document.getElementById("guest_email");
            if (guestName && !guestName.value.trim()) { alert("Please enter your name."); return false; }
            if (guestEmail && !guestEmail.value.trim()) { alert("Please enter your email."); return false; }
            if (guestEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.value)) { alert("Invalid email format."); return false; }
        }

        if (step === 2) {
            if (!shipCountry.value) { alert("Please select your country."); return false; }
            if (!shipPhone.value.trim()) { alert("Please enter a valid phone number including country code."); return false; }
            if (!shipAddress1.value.trim()) { alert("Please enter your street address."); return false; }
            if (!shipCity.value.trim()) { alert("Please enter your city."); return false; }
            if (!shipCounty.value.trim()) { alert("Please enter your county."); return false; }
            if (!shipState.value.trim()) { alert("Please enter your state/region."); return false; }
            if (!shipPostal.value.trim()) { alert("Please enter your postal code."); return false; }
        }

        if (step === 4) {
            const method = document.querySelector("input[name='PaymentMethod']:checked")?.value;
            if (method === "card") {
                const cardNumber = document.getElementById("card_number")?.value.trim() || "";
                const cardName = document.getElementById("card_name")?.value.trim() || "";
                const cardExp = document.getElementById("card_exp")?.value.trim() || "";
                const cardCvv = document.getElementById("card_cvv")?.value.trim() || "";

                if (!cardNumber || cardNumber.replace(/\s+/g, "").length < 13 || cardNumber.replace(/\s+/g, "").length > 19) {
                    alert("Please enter a valid card number."); return false;
                }
                if (!cardName) { alert("Please enter the cardholder name."); return false; }
                if (!/^\d{2}\/\d{2}$/.test(cardExp)) { alert("Please enter expiry in MM/YY format."); return false; }
                if (!/^\d{3,4}$/.test(cardCvv)) { alert("Please enter a valid CVV (3 or 4 digits)."); return false; }
            }
        }

        if (step === 5) {
            const agree = document.getElementById("agreeTerms")?.checked;
            if (!agree) { alert("You must agree to Terms & Conditions."); return false; }
        }

        return true;
    }

    // Button events
    btnNext.addEventListener("click", () => { if (!validateStep(currentStep)) return; setStep(currentStep + 1); });
    btnPrev?.addEventListener("click", () => setStep(currentStep - 1));

    // ==========================
    // SHIPPING & PAYMENT REVIEW
    // ==========================
    function updateShippingReview() {
        const name = shipFullName.value.trim() || "No name entered";
        const phone = shipPhone.value.trim() || "No phone entered";

        const parts = [
            shipAddress1.value.trim(),
            shipAddress2.value.trim(),
            shipCity.value.trim(),
            shipCounty.value.trim(),
            shipState.value.trim(),
            shipPostal.value.trim(),
            shipCountry.value.trim()
        ].filter(p => p);

        const addressText = parts.length ? parts.join(", ") : "No address entered";

        document.getElementById("review_name").textContent = name;
        document.getElementById("review_phone").textContent = phone;
        document.getElementById("review_address").textContent = addressText;
    }

    function updatePaymentReview() {
        const method = document.querySelector("input[name='PaymentMethod']:checked")?.value;
        if (!method) {
            document.getElementById("review_payment").textContent = "No payment method selected";
            return;
        }

        if (method === "card") {
            const cardNumber = document.getElementById("card_number")?.value.trim() || "";
            const last4 = cardNumber.replace(/\s+/g, "").slice(-4);
            document.getElementById("review_payment").textContent = `Card ending in ${last4}`;
        } else {
            document.getElementById("review_payment").textContent = method.charAt(0).toUpperCase() + method.slice(1);
        }
    }

    // ==========================
    // APPLY PROMO CODE
    // ==========================
    (() => {
        const promoInput = document.getElementById("promoCodeInput");
        const applyBtn = document.getElementById("applyPromoBtn");
        const promoMessage = document.getElementById("promoMessage");
        const appliedDiscountInput = document.getElementById("appliedDiscount");
        const totalSavedEl = document.getElementById("totalSaved");
        const guestCartKeyInput = document.getElementById("GuestCartKey");

        if (!promoInput || !applyBtn || !promoMessage) return;

        let promoApplied = false;

        applyBtn.addEventListener("click", async () => {
            if (promoApplied) return;

            const code = promoInput.value.trim();
            if (!code) {
                promoMessage.style.display = "block";
                promoMessage.textContent = "Please enter a promo code.";
                promoMessage.className = "text-danger mt-2";
                return;
            }

            applyBtn.disabled = true;
            applyBtn.textContent = "Applying…";

            try {
                const response = await fetch("/Checkout/ApplyPromo", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        PromoCode: code,
                        ShippingAmount: parseMoney(document.getElementById("shipping-amount")?.textContent),
                        GuestCartKey: guestCartKeyInput?.value || null
                    })
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    promoApplied = true;
                    if (appliedDiscountInput) appliedDiscountInput.value = result.promoDiscount || 0;

                    if (typeof updateTotals === "function") {
                        const shippingVal = parseMoney(elShipping.textContent || "0");
                        result.shipping = shippingVal;
                        result.total = result.discountedSubtotal + result.tax + shippingVal;
                        updateTotals(result);
                    }

                    const promoDiscountRow = document.getElementById("promoDiscountRow");
                    if (promoDiscountRow) promoDiscountRow.style.display = "table-row";

                    promoMessage.style.display = "block";
                    promoMessage.textContent = result.message || "Promo applied successfully!";
                    promoMessage.className = "text-success mt-2";
                } else {
                    promoMessage.style.display = "block";
                    promoMessage.textContent = result.message || "Promo could not be applied";
                    promoMessage.className = "text-danger mt-2";
                    applyBtn.disabled = false;
                    applyBtn.textContent = "Apply";
                }
            } catch (err) {
                console.error(err);
                promoMessage.style.display = "block";
                promoMessage.textContent = "Error applying promo code. Try again later.";
                promoMessage.className = "text-danger mt-2";
                applyBtn.disabled = false;
                applyBtn.textContent = "Apply";
            }
        });
    })();

    // ==========================
    // SHIPPING OPTION CHANGE
    // ==========================
    document.querySelectorAll("input[name='ShippingOption']").forEach(el => {
        el.addEventListener("change", () => {
            const shippingVal = parseMoney(elShipping.textContent);
            const taxVal = recalcTax(elDSubtotal.textContent, shippingVal);
            recalcTotals(elDSubtotal.textContent, shippingVal, taxVal);
        });
    });

    // ==========================
    // PLACE ORDER BUTTON
    // ==========================
    btnPlace?.addEventListener("click", () => {
        if (!validateStep(currentStep)) return;

        btnPlace.disabled = true;
        btnPlace.textContent = "Placing…";

        const orderData = {
            guestName: document.getElementById("guest_name")?.value,
            guestEmail: document.getElementById("guest_email")?.value,
            shipping: {
                fullName: shipFullName.value,
                phone: shipPhone.value,
                address1: shipAddress1.value,
                address2: shipAddress2.value,
                city: shipCity.value,
                county: shipCounty.value,
                state: shipState.value,
                postal: shipPostal.value,
                country: shipCountry.value
            },
            paymentMethod: document.querySelector("input[name='PaymentMethod']:checked")?.value,
            promoCode: document.getElementById("promoCodeInput")?.value || "",
            appliedDiscount: parseMoney(document.getElementById("appliedDiscount")?.value)
        };

        fetch("/Checkout/PlaceOrder", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(orderData)
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) window.location.href = `/Checkout/Confirmation/${data.orderId}`;
                else {
                    alert(data.message || "Error placing order.");
                    btnPlace.disabled = false;
                    btnPlace.textContent = "Place Order";
                }
            })
            .catch(err => {
                console.error(err);
                btnPlace.disabled = false;
                btnPlace.textContent = "Place Order";
            });
    });

    // ==========================
    // INITIALIZE STEP
    // ==========================
    setStep(1);
});
