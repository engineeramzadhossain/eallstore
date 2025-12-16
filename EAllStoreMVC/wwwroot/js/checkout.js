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
    const shipCountry = document.getElementById("ship_country");
    const shipPhone = document.getElementById("ship_phone");
    const shipFullName = document.getElementById("ship_fullname");
    const shipAddress1 = document.getElementById("ship_address1");
    const shipAddress2 = document.getElementById("ship_address2");
    const shipCity = document.getElementById("ship_city");
    const shipCounty = document.getElementById("ship_county"); // NEW
    const shipState = document.getElementById("ship_state");
    const shipPostal = document.getElementById("ship_postal");
    const shipLat = document.getElementById("ship_lat");
    const shipLng = document.getElementById("ship_lng");

    // Map & geolocation
    const btnUseLocation = document.getElementById("btn-use-location");
    const mapContainer = document.getElementById("map-preview");
    let map, marker, geocoder;

    // Country data array
    let countryData = [];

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
        updatePlaceOrderButton(currentStep); // <-- ensures Place Order button visibility

        /*btnPlace.classList.toggle("d-none", currentStep !== maxStep);*/

        progress.dataset.currentStep = currentStep;
        Array.from(progress.querySelectorAll("li")).forEach(li => {
            const s = parseInt(li.dataset.step);
            li.classList.toggle("active", s <= currentStep);
        });

        // 👇 Add this so review info fills in
        if (currentStep === 5) {
            updateShippingReview();
            updatePaymentReview();
        }
        updatePlaceOrderButton(currentStep);

        window.scrollTo({ top: 0, behavior: "smooth" });
    }


    // TOTALS & TAX
    // ==========================
    // Recalculate tax based on discounted subtotal and shipping
    function recalcTax(discountedSubtotalVal, shippingVal) {
        const discountedSubtotal = parseMoney(discountedSubtotalVal);
        const shipping = parseMoney(shippingVal);

        const selectedCountry = shipCountry.value?.trim() || '';
        const isShippingTaxable = selectedCountry !== 'United States';

        // Taxable amount = discounted subtotal + shipping (if taxable)
        const taxableAmount = discountedSubtotal + (isShippingTaxable ? shipping : 0);
        const tax = parseFloat((taxableAmount * 0.05).toFixed(2)); // 5% tax

        elTax.textContent = fmt(tax);
        return tax;
    }


    // Recalculate total based on discounted subtotal, shipping, and tax
    function recalcTotals(discountedSubtotalVal, shippingVal, taxVal) {
        const discountedSubtotal = parseMoney(discountedSubtotalVal);
        const shipping = parseMoney(shippingVal);
        const tax = parseMoney(taxVal);

        const total = discountedSubtotal + shipping + tax;
        elTotal.textContent = fmt(total);
    }




    // ==========================
    // INITIAL CALCULATION ON PAGE LOAD
    // ==========================
    const initialTax = recalcTax(elDSubtotal.textContent, elShipping.textContent);
    recalcTotals(elDSubtotal.textContent, elShipping.textContent, initialTax);




    // STEP VALIDATION
    // ==========================
    async function validateStep(step) {
        if (step === 1) {
            let fullName = "";
            let email = "";

            // Check if authenticated user
            const authNameEl = document.querySelector('input[name="UserName"]');
            const authEmailEl = document.querySelector('input[name="Email"]');

            if (authNameEl && authEmailEl) {
                // Authenticated user
                fullName = authNameEl.value?.trim() || "";
                email = authEmailEl.value?.trim() || "";
            } else {
                // Guest user
                const guestNameEl = document.getElementById("guest_name");
                const guestEmailEl = document.getElementById("guest_email");

                fullName = guestNameEl?.value?.trim() || "";
                email = guestEmailEl?.value?.trim() || "";

                // Only for guest users: check email availability via AJAX
                if (!fullName) {
                    alert("Please enter your full name.");
                    return false;
                }

                if (!email) {
                    alert("Please enter your email.");
                    return false;
                }

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    alert("Invalid email format.");
                    return false;
                }

                const emailExists = await checkEmailExists(email);
                if (emailExists) {
                    alert("This email is already registered. Please use a different email or login.");
                    return false;
                }

                return true;
            }

            // Validation for authenticated user
            if (!fullName) {
                alert("Please enter your full name.");
                return false;
            }

            if (!email) {
                alert("Please enter your email.");
                return false;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert("Invalid email format.");
                return false;
            }

            return true;
        }

        if (step === 2) {
            const shipPhone = document.getElementById("ship_phone");
            const shipCountry = document.getElementById("ship_country");
            const shipAddress1 = document.getElementById("ship_address1");
            const shipCity = document.getElementById("ship_city");
            const shipCounty = document.getElementById("ship_county");
            const shipState = document.getElementById("ship_state");
            const shipPostal = document.getElementById("ship_postal");

            if (!shipCountry.value) { alert("Please select your country."); return false; }

            // Use your existing validatePhone()
            validatePhone();
            if (!shipPhone.checkValidity()) {
                alert(shipPhone.validationMessage || "Please enter a valid phone number.");
                return false;
            }

            if (!shipAddress1.value.trim()) { alert("Please enter your street address."); return false; }
            if (!shipCity.value.trim()) { alert("Please enter your city."); return false; }
            if (!shipCounty.value.trim()) { alert("Please enter your county."); return false; }
            if (!shipState.value.trim()) { alert("Please enter your state/region."); return false; }
            if (!shipPostal.value.trim()) { alert("Please enter your postal code."); return false; }

            return true;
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


    async function checkEmailExists(email) {
        try {
            const response = await fetch("/Account/CheckEmailExists", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ Email: email })
            });
            const data = await response.json();
            return data.exists; // true if email already exists
        } catch (err) {
            console.error("Email check error:", err);
            return false; // fallback to allow progression if server fails
        }
    }


    btnNext.addEventListener("click", async () => {
        if (!await validateStep(currentStep)) return;

        if (currentStep === 1) {
            // Save full name to shipping field immediately
            const fullNameInput = document.getElementById("guest_name") || document.getElementById("UserName");
            const shippingFullName = document.getElementById("ShipFullName");
            if (fullNameInput && shippingFullName) {
                shippingFullName.value = fullNameInput.value.trim();
            }
        }

        if (currentStep === 2) {
            // Save updated shipping address to session via AJAX
            const shippingData = {
                ShipFullName: document.getElementById("ShipFullName").value.trim(),
                ShipPhone: document.getElementById("ship_phone").value.trim(),
                ShipAddress1: document.getElementById("ship_address1").value.trim(),
                ShipAddress2: document.getElementById("ship_address2").value.trim(),
                ShipCity: document.getElementById("ship_city").value.trim(),
                ShipCounty: document.getElementById("ship_county").value.trim(),
                ShipState: document.getElementById("ship_state").value.trim(),
                ShipPostalCode: document.getElementById("ship_postal").value.trim(),
                ShipCountry: document.getElementById("ship_country").value.trim()
            };

            await fetch("/Checkout/UpdateGuestShippingSession", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(shippingData)
            });
        }

        setStep(currentStep + 1);
    });


    btnPrev.addEventListener("click", () => {
        setStep(currentStep - 1);
    });



    // ==========================
    // COUNTRY DROPDOWN & PHONE FUNCTIONS
    // ==========================
    function populateCountries(data) {
        countryData = data;
        shipCountry.innerHTML = "";

        // Placeholder
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select Country";
        placeholder.disabled = true;
        placeholder.selected = true;
        shipCountry.appendChild(placeholder);

        // Countries
        data.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.countryName;
            opt.textContent = c.countryName;
            opt.dataset.phoneCode = c.countryCode.replace("+", "");
            opt.dataset.phoneLength = c.phoneLength;
            shipCountry.appendChild(opt);
        });

        updatePhonePlaceholder();
        applyCountryCode();
        updatePhoneReview();
    }
    //one part 
    function updatePhonePlaceholder() {
        const selected = shipCountry.selectedOptions[0];
        if (!selected) return;
        const code = selected.dataset.phoneCode || "000";
        shipPhone.placeholder = `+${code} xxxxxxxx`;
    }

    function applyCountryCode() {
        const selected = shipCountry.selectedOptions[0];
        if (!selected) return;
        const code = selected.dataset.phoneCode || "000";

        if (!shipPhone.value.startsWith(`+${code} `)) {
            shipPhone.value = `+${code} `;
        }

        setTimeout(() => {
            shipPhone.setSelectionRange(shipPhone.value.length, shipPhone.value.length);
            shipPhone.focus();
        }, 0);
    }

    function validatePhone() {
        const selected = shipCountry.selectedOptions[0];
        if (!selected) return;
        const requiredLength = parseInt(selected.dataset.phoneLength) || 0;
        const code = (selected.dataset.phoneCode || "").replace(/\D/g, "");
        let digits = shipPhone.value.replace(/\D/g, "");
        if (code && digits.startsWith(code)) digits = digits.slice(code.length);
        if (requiredLength && digits.length !== requiredLength) {
            shipPhone.setCustomValidity(`Phone must be ${requiredLength} digits (after +${code}) for ${selected.textContent}`);
        } else {
            shipPhone.setCustomValidity("");
        }
    }

    function updatePhoneReview() {
        const reviewPhone = document.getElementById("review_phone");
        if (!reviewPhone) return;
        const selected = shipCountry.selectedOptions[0];
        const countryCode = selected ? `+${selected.dataset.phoneCode || "1"}` : "+1";
        const phoneDigits = shipPhone.value.replace(/^\+\d+\s*/, "").trim();
        reviewPhone.textContent = `${countryCode} ${phoneDigits}`;
    }

    // ==========================
    // Event listeners – Part 1
    // ==========================
    shipPhone.addEventListener("input", () => {
        validatePhone();
        updatePhoneReview();
        applyCountryCode();
    });
    shipPhone.addEventListener("focus", applyCountryCode);
    shipCountry.addEventListener("change", () => {
        updatePhonePlaceholder();
        validatePhone();
        updatePhoneReview();
        applyCountryCode();
    });
    // ==========================
    // MAP & AUTOCOMPLETE
    // ==========================
    function initMap(lat = 23.8103, lng = 90.4125) {
        geocoder = new google.maps.Geocoder();
        const center = new google.maps.LatLng(lat, lng);
        map = new google.maps.Map(mapContainer, { center, zoom: 14 });
        marker = new google.maps.Marker({ position: center, map: map, draggable: true });
        marker.addListener("dragend", () => geocodePosition(marker.getPosition()));
    }

    function geocodePosition(pos) {
        geocoder.geocode({ location: pos }, (results, status) => {
            if (status === "OK" && results[0]) {
                const comp = results[0].address_components;
                let streetNumber = "", route = "", city = "", county = "", state = "", postal = "", country = "";

                comp.forEach(c => {
                    if (c.types.includes("street_number")) streetNumber = c.long_name;
                    if (c.types.includes("route")) route = c.long_name;
                    if (c.types.includes("locality")) city = c.long_name;
                    if (!city && c.types.includes("sublocality_level_1")) city = c.long_name;
                    if (!city && c.types.includes("sublocality_level_2")) city = c.long_name;
                    if (!city && c.types.includes("neighborhood")) city = c.long_name;
                    if (c.types.includes("administrative_area_level_2")) county = c.long_name;
                    if (c.types.includes("administrative_area_level_1")) state = c.long_name;
                    if (c.types.includes("postal_code")) postal = c.long_name;
                    if (c.types.includes("country")) country = c.long_name;
                });

                shipAddress1.value = `${streetNumber} ${route}`.trim();
                shipCity.value = city;
                shipCounty.value = county;
                shipState.value = state;
                shipPostal.value = postal;

                if (country) {
                    const opt = Array.from(shipCountry.options).find(o => o.textContent === country);
                    if (opt) shipCountry.value = opt.value;
                }

                shipLat.value = pos.lat();
                shipLng.value = pos.lng();
            }
        });
    }

    function initAutocomplete() {
        if (!shipAddress1) return;
        const autocomplete = new google.maps.places.Autocomplete(shipAddress1, { types: ["address"] });

        autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            if (!place.address_components || !place.geometry) return;

            let streetNumber = "", route = "", city = "", county = "", state = "", postal = "", country = "";
            place.address_components.forEach(c => {
                if (c.types.includes("street_number")) streetNumber = c.long_name;
                if (c.types.includes("route")) route = c.long_name;
                if (c.types.includes("locality")) city = c.long_name;
                if (!city && c.types.includes("sublocality_level_1")) city = c.long_name;
                if (!city && c.types.includes("sublocality_level_2")) city = c.long_name;
                if (!city && c.types.includes("neighborhood")) city = c.long_name;
                if (c.types.includes("administrative_area_level_2")) county = c.long_name;
                if (c.types.includes("administrative_area_level_1")) state = c.long_name;
                if (c.types.includes("postal_code")) postal = c.long_name;
                if (c.types.includes("country")) country = c.long_name;
            });

            shipAddress1.value = `${streetNumber} ${route}`.trim();
            shipCity.value = city;
            shipCounty.value = county;
            shipState.value = state;
            shipPostal.value = postal;

            if (country) {
                const opt = Array.from(shipCountry.options).find(o => o.textContent === country);
                if (opt) shipCountry.value = opt.value;
            }

            shipLat.value = place.geometry.location.lat();
            shipLng.value = place.geometry.location.lng();
            if (marker) marker.setPosition(place.geometry.location);
            if (map) map.setCenter(place.geometry.location);
        });
    }

    // ==========================
    // USE MY LOCATION BUTTON
    // ==========================
    if (btnUseLocation) {
        btnUseLocation.addEventListener("click", () => {
            if (!navigator.geolocation) { alert("Geolocation not supported."); return; }
            btnUseLocation.disabled = true;
            btnUseLocation.textContent = "Locating…";

            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude;
                    const lng = pos.coords.longitude;
                    initMap(lat, lng);

                    geocoder.geocode({ location: new google.maps.LatLng(lat, lng) }, (results, status) => {
                        if (status === "OK" && results[0]) {
                            const comp = results[0].address_components;
                            let countryName = "";
                            comp.forEach(c => { if (c.types.includes("country")) countryName = c.long_name; });

                            const opt = Array.from(shipCountry.options).find(o => o.textContent === countryName);
                            if (opt) opt.selected = true;

                            updatePhonePlaceholder();
                            updatePhoneReview();

                            comp.forEach(c => {
                                if (c.types.includes("locality") || c.types.includes("sublocality_level_1")) shipCity.value = c.long_name;
                                if (c.types.includes("administrative_area_level_1")) shipState.value = c.long_name;
                                if (c.types.includes("postal_code")) shipPostal.value = c.long_name;
                            });

                            if (marker) marker.setPosition(new google.maps.LatLng(lat, lng));
                            if (map) map.setCenter(new google.maps.LatLng(lat, lng));
                        }
                    });

                    btnUseLocation.textContent = "Location Captured ✓";
                },
                (err) => {
                    console.error(err);
                    btnUseLocation.disabled = false;
                    btnUseLocation.textContent = "Use My Current Location";
                    alert("Unable to get your location.");
                }
            );
        });
    }
    // Part 2

    // ==========================
    // SHIPPING & PAYMENT REVIEW
    // ==========================
    function updateShippingReview() {
        // Get elements safely (fallback to querySelector if needed)
        const shipFullNameEl = document.getElementById("ship_fullname") || document.querySelector('[name="ShipFullName"]');
        const shipPhoneEl = document.getElementById("ship_phone") || document.querySelector('[name="ShipPhone"]');
        const shipAddress1El = document.getElementById("ship_address1");
        const shipAddress2El = document.getElementById("ship_address2");
        const shipCityEl = document.getElementById("ship_city");
        const shipCountyEl = document.getElementById("ship_county");
        const shipStateEl = document.getElementById("ship_state");
        const shipPostalEl = document.getElementById("ship_postal");
        const shipCountryEl = document.getElementById("ship_country");

        // Get values with fallbacks
        const name = shipFullNameEl?.value.trim() || "No name entered";
        const phone = shipPhoneEl?.value.trim() || "No phone entered";
        const addressParts = [
            shipAddress1El?.value.trim(),
            shipAddress2El?.value.trim(),
            shipCityEl?.value.trim(),
            shipCountyEl?.value.trim(),
            shipStateEl?.value.trim(),
            shipPostalEl?.value.trim(),
            shipCountryEl?.value.trim()
        ].filter(p => p);

        const addressText = addressParts.length ? addressParts.join(", ") : "No address entered";

        // Update review fields safely
        const reviewName = document.getElementById("review_name");
        const reviewPhone = document.getElementById("review_phone");
        const reviewAddress = document.getElementById("review_address");

        if (reviewName) reviewName.textContent = name;
        if (reviewPhone) reviewPhone.textContent = phone;
        if (reviewAddress) reviewAddress.textContent = addressText;
    }

    function updatePaymentReview() {
        const reviewPayment = document.getElementById("review_payment");
        if (!reviewPayment) return;

        const method = document.querySelector("input[name='PaymentMethod']:checked")?.value;
        if (!method) {
            reviewPayment.textContent = "No payment method selected";
            return;
        }

        if (method === "card") {
            const cardNumber = document.getElementById("card_number")?.value.trim() || "";
            const last4 = cardNumber.replace(/\s+/g, "").slice(-4) || "XXXX";
            reviewPayment.textContent = `Card ending in ${last4}`;
        } else {
            reviewPayment.textContent = method.charAt(0).toUpperCase() + method.slice(1);
        }
    }


    // ==========================
    // APPLY PROMO CODE
    // ==========================
    (() => {
        const promoInput = document.getElementById("promoCodeInput");
        const applyBtn = document.getElementById("applyPromoBtn");
        const promoMessage = document.getElementById("promoMessage");
        const appliedDiscountInput = document.getElementById("appliedDiscount"); // hidden input for backend
        const totalSavedEl = document.getElementById("totalSave"); // element showing total savings
        const guestCartKeyInput = document.getElementById("GuestCartKey"); // hidden input for guest cart
        const promoDiscountValueEl = document.getElementById("promoDiscountValue"); // promo discount display cell
        const promoDiscountRow = document.getElementById("promoDiscountRow"); // entire row

        // Elements for other totals
        const subtotalValueEl = document.getElementById("subtotalValue");
        const subtotalDValueEl = document.getElementById("subtotalDValue");
        const shippingEl = document.getElementById("shipping");
        const discountValueEl = document.getElementById("discountValue");
        const taxValueEl = document.getElementById("taxValue");
        const totalValueEl = document.getElementById("totalValue");

        if (!promoInput || !applyBtn || !promoMessage) return;

        // Reset promo when user edits input
        promoInput.addEventListener("input", () => {
            // Hide promo row if any
            if (promoDiscountRow) promoDiscountRow.style.display = "none";

            // Clear promo discount value
            if (promoDiscountValueEl) promoDiscountValueEl.textContent = "-$0.00";

            // Reset apply button text
            if (applyBtn) applyBtn.textContent = "Apply";
            applyBtn.disabled = false;

            // Clear message
            if (promoMessage) {
                promoMessage.style.display = "none";
                promoMessage.textContent = "";
            }

            // Reset hidden discount input
            if (appliedDiscountInput) appliedDiscountInput.value = 0;
        });

        applyBtn.addEventListener("click", async () => {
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
                        ShippingAmount: parseMoney(shippingEl?.textContent || "0"),
                        GuestCartKey: guestCartKeyInput?.value || null
                    })
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    // Save new promo discount for backend
                    if (appliedDiscountInput) appliedDiscountInput.value = result.promoDiscount ?? 0;

                    // Update promo discount value
                    if (promoDiscountValueEl) {
                        const discountAmount = result.promoDiscount ?? 0;
                        promoDiscountValueEl.textContent = discountAmount > 0 ? `-$${discountAmount.toFixed(2)}` : "-$0.00";
                        promoDiscountRow.style.display = discountAmount > 0 ? "flex" : "none";
                    }

                    // Update total saved display
                    if (totalSavedEl) {
                        const totalSaved = result.totalSaved ?? 0;
                        totalSavedEl.textContent = "$" + Math.abs(totalSaved).toFixed(2);
                    }

                    // Update other totals dynamically
                    if (subtotalValueEl) subtotalValueEl.textContent = "$" + (result.subtotal ?? 0).toFixed(2);
                    if (subtotalDValueEl) subtotalDValueEl.textContent = "$" + (result.discountedSubtotal ?? 0).toFixed(2);
                    if (shippingEl) shippingEl.textContent = "$" + (result.shipping ?? 0).toFixed(2);
                    if (discountValueEl) discountValueEl.textContent = "-$" + (result.productsDiscount ?? 0).toFixed(2);
                    if (taxValueEl) taxValueEl.textContent = "$" + (result.tax ?? 0).toFixed(2);
                    if (totalValueEl) totalValueEl.textContent = "$" + (result.total ?? 0).toFixed(2);

                    // Optional: call external updateTotals function if exists
                    if (typeof updateTotals === "function") updateTotals(result);

                    // Show success message
                    promoMessage.style.display = "block";
                    promoMessage.textContent = `Promo applied! Discount: $${(result.promoDiscount ?? 0).toFixed(2)}`;
                    promoMessage.className = "text-success mt-2";

                    applyBtn.textContent = "Applied ✓";
                    applyBtn.disabled = false;
                } else {
                    promoMessage.style.display = "block";
                    promoMessage.textContent = result.message ?? "Invalid promo code.";
                    promoMessage.className = "text-danger mt-2";

                    applyBtn.disabled = false;
                    applyBtn.textContent = "Apply";
                }
            } catch (err) {
                console.error("Promo error:", err);
                promoMessage.style.display = "block";
                promoMessage.textContent = "Unexpected error applying promo code.";
                promoMessage.className = "text-danger mt-2";

                applyBtn.disabled = false;
                applyBtn.textContent = "Apply";
            }
        });

        // Utility to parse money string like "$716.40" to float

    })();







    // ===== Function to initialize Place Order button =====
    function initPlaceOrderButton() {
        const btnPlace = document.getElementById("btn-place-order");
        const form = document.getElementById("checkout-form");
        const spinner = document.getElementById("checkoutSpinner"); // optional spinner
        if (!btnPlace || !form) return;

        btnPlace.addEventListener("click", async (e) => {
            e.preventDefault();

            // ===== 1️⃣ Disable button & show spinner =====
            btnPlace.disabled = true;
            btnPlace.textContent = "Placing Order…";
            if (spinner) spinner.style.display = "inline-block";

            try {
                // ===== 2️⃣ Validate current step =====
                if (typeof validateStep === "function") {
                    const valid = await validateStep(currentStep);
                    if (!valid) throw new Error("Step validation failed.");
                }

                // ===== 3️⃣ Collect form data =====
                const formData = new FormData(form);

                // Guest info
                const guestNameEl = document.getElementById("guest_name") || document.getElementById("txtGuestName");
                const guestEmailEl = document.getElementById("guest_email") || document.getElementById("txtGuestEmail");
                if (guestNameEl) formData.set("GuestName", guestNameEl.value.trim());
                if (guestEmailEl) formData.set("GuestEmail", guestEmailEl.value.trim());

                // Explicit checkout fields (shipping/payment/user)
                const explicitFields = {
                    UserName: document.getElementById("txtUserName")?.value,
                    Email: document.getElementById("txtEmail")?.value,
                    ShippingOption: document.querySelector('input[name="shippingOption"]:checked')?.value,
                    PaymentMethod: document.querySelector('input[name="paymentMethod"]:checked')?.value,
                    ShipFullName: document.getElementById("txtShipFullName")?.value,
                    ShipPhone: document.getElementById("txtShipPhone")?.value,
                    ShipAddress1: document.getElementById("txtShipAddress1")?.value,
                    ShipAddress2: document.getElementById("txtShipAddress2")?.value,
                    ShipCity: document.getElementById("txtShipCity")?.value,
                    ShipState: document.getElementById("txtShipState")?.value,
                    ShipPostalCode: document.getElementById("txtShipPostalCode")?.value,
                    ShipCountry: document.getElementById("txtShipCountry")?.value
                };
                for (const key in explicitFields) {
                    if (explicitFields[key] !== undefined) formData.set(key, explicitFields[key]);
                }

                // Promo discount and shipping
                const discountVal = document.getElementById("appliedDiscount")?.value || "0";
                formData.set("Cart.PromoDiscount", discountVal);
                formData.set("Cart.ShippingAmount", parseMoney(document.getElementById("shipping")?.textContent));

                // Convert FormData to nested JSON
                const data = {};
                formData.forEach((v, k) => {
                    const keys = k.split('.');
                    let obj = data;
                    for (let i = 0; i < keys.length; i++) {
                        const key = keys[i];
                        if (i === keys.length - 1) obj[key] = v;
                        else obj[key] = obj[key] || {};
                        obj = obj[key];
                    }
                });

                // Include Cart object if not exists
                if (!data.Cart) data.Cart = window.CartViewModel || {};
                if (!data.Cart.PromoDiscount) data.Cart.PromoDiscount = parseFloat(discountVal);

                // ===== 4️⃣ CSRF token =====
                const token = document.querySelector('input[name="__RequestVerificationToken"]')?.value;

                // ===== 5️⃣ Call backend =====
                const response = await fetch("/Checkout/PlaceOrder", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { "X-RequestVerificationToken": token } : {})
                    },
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                // ===== 6️⃣ Handle failure =====
                // ===== 6️⃣ Handle failure =====
                if (!response.ok || !result.success) {
                    if (result.errors && result.errors.length > 0) {
                        // Filter only valid error entries
                        const validErrors = result.errors
                            .map(e => {
                                const field = e.Field || null;
                                const errs = Array.isArray(e.Errors) ? e.Errors.join(", ") : e.Errors;
                                if (field || errs) {
                                    return field ? `${field}: ${errs || "Unknown error"}` : `${errs || "Unknown error"}`;
                                }
                                return null;
                            })
                            .filter(Boolean);

                        // Show all valid errors in one alert
                        if (validErrors.length > 0) {
                            alert("Please fix the following errors:\n" + validErrors.join("\n"));
                        } else {
                            alert(result.message || "Failed to place order.");
                        }
                    } else {
                        alert(result.message || "Failed to place order.");
                    }
                    return;
                }



                // ===== 7️⃣ Success: redirect =====
                const orderId = result.order?.OrderId ?? result.order?.orderId;
                if (orderId) {
                    window.location.href = `/Checkout/Confirmation/${orderId}`;
                } else {
                    alert(`Order placed successfully! Total: $${result.total?.toFixed(2) || "0.00"}`);
                    window.location.href = "/Order/Confirmation";
                }

            } catch (err) {
                console.error("Place order error:", err);
                alert(err.message || "Unexpected error while placing order.");
            } finally {
                // ===== 8️⃣ Re-enable button & hide spinner =====
                btnPlace.disabled = false;
                btnPlace.textContent = "Place Order";
                if (spinner) spinner.style.display = "none";
            }
        });
    }

    // ===== Call this manually when DOM is ready =====
    initPlaceOrderButton();




    // ==========================
    // Centralized function to update totals
    // ==========================
    function updateTotals(result) {
        // If result passed (from server), use server values
        if (result) {
            elSubtotal.textContent = `$${result.subtotal.toFixed(2)}`;
            elDSubtotal.textContent = `$${result.discountedSubtotal.toFixed(2)}`;
            elShipping.textContent = `$${result.shipping.toFixed(2)}`;
            elTax.textContent = `$${result.tax.toFixed(2)}`;
            elTotal.textContent = `$${result.total.toFixed(2)}`;

            const hAppliedDiscount = document.getElementById("appliedDiscount");
            if (hAppliedDiscount) hAppliedDiscount.value = result.promoDiscount.toFixed(2);

            const totalSavedEl = document.getElementById("totalSave");
            if (totalSavedEl) totalSavedEl.textContent = `-$${result.totalSave.toFixed(2)}`;

            // Update hidden inputs
            const hTotalPrice = document.getElementById("Cart_TotalPrice");
            if (hTotalPrice) hTotalPrice.value = result.subtotal.toFixed(2);
            const hTotalDPrice = document.getElementById("Cart_TotalDPrice");
            if (hTotalDPrice) hTotalDPrice.value = result.discountedSubtotal.toFixed(2);
            const hShipping = document.getElementById("selectedShipping");
            if (hShipping) hShipping.value = result.shipping.toFixed(2);
            const hEstimatedTax = document.getElementById("EstimatedTax");
            if (hEstimatedTax) hEstimatedTax.value = result.tax.toFixed(2);
            const hEstimatedTotal = document.getElementById("EstimatedTotal");
            if (hEstimatedTotal) hEstimatedTotal.value = result.total.toFixed(2);

            return; // done updating from server
        }

        // Otherwise, fallback to DOM values (legacy behavior)
        const discountedSubtotalVal = parseMoney(elDSubtotal.textContent);
        const shippingVal = parseMoney(elShipping.textContent);

        const taxVal = recalcTax(discountedSubtotalVal, shippingVal);
        recalcTotals(discountedSubtotalVal, shippingVal, taxVal);

        const hTotalPrice = document.getElementById("Cart_TotalPrice");
        const hTotalDPrice = document.getElementById("Cart_TotalDPrice");
        const hShipping = document.getElementById("selectedShipping");
        const hEstimatedTax = document.getElementById("EstimatedTax");
        const hEstimatedTotal = document.getElementById("EstimatedTotal");
        const hAppliedDiscount = document.getElementById("appliedDiscount"); // promo discount
        const hiddenTotalSaveEl = document.getElementById("TotalSave"); // total savings

        if (hTotalPrice) hTotalPrice.value = parseMoney(elSubtotal.textContent).toFixed(2);
        if (hTotalDPrice) hTotalDPrice.value = discountedSubtotalVal.toFixed(2);
        if (hShipping) hShipping.value = shippingVal.toFixed(2);
        if (hEstimatedTax) hEstimatedTax.value = taxVal.toFixed(2);
        if (hEstimatedTotal) hEstimatedTotal.value = (discountedSubtotalVal + shippingVal + taxVal).toFixed(2);

        if (hAppliedDiscount) {
            const promoVal = parseMoney(document.getElementById("promoDiscountValue")?.textContent || "0");
            hAppliedDiscount.value = promoVal.toFixed(2);
        }

        const prodDiscInput = document.querySelector('input[name="Discount"]');
        if (prodDiscInput) {
            const prodSave = parseMoney(document.getElementById("discountValue")?.textContent || "0");
            prodDiscInput.value = prodSave.toFixed(2);
        }

        const totalSavedElDOM = document.getElementById("totalSave");
        const currentProductDiscount = parseMoney(elDiscount.textContent || "0");
        const promoDiscount = parseMoney(document.getElementById("promoDiscountValue")?.textContent || "0");
        const totalSave = currentProductDiscount + promoDiscount;

        if (totalSavedElDOM && hiddenTotalSaveEl) {
            totalSavedElDOM.textContent = `$${totalSave.toFixed(2)}`;
            hiddenTotalSaveEl.value = totalSave.toFixed(2);
        }
    }

    // -------------------------
    // Shipping option changes
    // -------------------------
    document.querySelectorAll("input[name='ShippingOption']").forEach(radio => {
        radio.addEventListener("change", () => {
            const shippingPrice = parseFloat(radio.dataset.price) || 0;
            elShipping.textContent = fmt(shippingPrice);
            document.getElementById("selectedShipping").value = shippingPrice.toFixed(2);

            // Update all totals and savings
            updateTotals();
        });
    });




    // ==========================
    // LOAD COUNTRIES JSON
    // ==========================
    fetch("/json/Country.json")
        .then(res => res.json())
        .then(data => populateCountries(data))
        .catch(err => console.error("Country JSON load error:", err));

    // ==========================
    // INITIALIZE
    // ==========================
    setStep(1);
    initMap();
    initAutocomplete();

    // Live update review on input changes
    const shippingFields = [shipFullName, shipPhone, shipAddress1, shipAddress2, shipCity, shipCounty, shipState, shipPostal, shipCountry];
    shippingFields.forEach(el => {
        if (!el) return;
        el.addEventListener("input", updateShippingReview);
        el.addEventListener("change", updateShippingReview);
    });

    // Payment review live updates
    document.querySelectorAll("input[name='PaymentMethod'], #card_number, #card_name, #card_exp, #card_cvv").forEach(el => {
        if (!el) return;
        el.addEventListener("input", updatePaymentReview);
        el.addEventListener("change", updatePaymentReview);
    });

    function updatePlaceOrderButton(step) {
        if (!btnPlace) return;
        if (step === 5) {
            btnPlace.classList.remove("d-none");
        } else {
            btnPlace.classList.add("d-none");
        }
    }


 

});

