document.addEventListener("DOMContentLoaded", () => {
    // ==========================
    // SHIPPING COUNTRY & PHONE
    // ==========================
    const shipCountry = document.getElementById("ship_country");
    const shipPhone = document.getElementById("ship_phone");
    const shipPostal = document.getElementById("ship_postal");

    if (!shipCountry || !shipPhone) return;

    // Country change updates phone placeholder and optional validation
    shipCountry.addEventListener("change", () => {
        const country = shipCountry.value;
        if (!country) return;

        // Example: you can enhance to set proper phone masks
        if (country === "United States") {
            shipPhone.placeholder = "+1 (555) 555-5555";
        } else if (country === "Canada") {
            shipPhone.placeholder = "+1 (555) 555-5555";
        } else if (country === "United Kingdom") {
            shipPhone.placeholder = "+44 7123 456789";
        } else {
            shipPhone.placeholder = "Enter phone with country code";
        }

        // Recalculate tax if country affects it
        const discountedSubtotalVal = document.getElementById("subtotalDValue")?.textContent || "0";
        const shippingVal = document.getElementById("shipping")?.textContent || "0";
        if (typeof recalcTax === "function" && typeof recalcTotals === "function") {
            const taxVal = recalcTax(discountedSubtotalVal, shippingVal);
            recalcTotals(discountedSubtotalVal, shippingVal, taxVal);
        }
    });

    // Optional: Postal code validation on blur
    shipPostal.addEventListener("blur", () => {
        const postal = shipPostal.value.trim();
        if (!postal) return;

        const country = shipCountry.value;
        let valid = true;

        // Simplified postal validation per country (can extend)
        if (country === "United States") valid = /^[0-9]{5}(-[0-9]{4})?$/.test(postal);
        else if (country === "Canada") valid = /^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/.test(postal);

        if (!valid) {
            alert("Please enter a valid postal code for " + country);
            shipPostal.focus();
        }
    });

    // ==========================
    // OPTIONAL: Auto-format phone input
    // ==========================
    shipPhone.addEventListener("input", () => {
        let val = shipPhone.value;
        // Remove non-digit except +
        val = val.replace(/[^\d+]/g, "");
        shipPhone.value = val;
    });

    // ==========================
    // OPTIONAL: Geolocation or Address Suggestion
    // ==========================
    // Example placeholder logic; you can integrate Google Maps or other API
    const shipAddress1 = document.getElementById("ship_address1");
    const shipCity = document.getElementById("ship_city");
    const shipState = document.getElementById("ship_state");
    if (shipAddress1) {
        shipAddress1.addEventListener("blur", () => {
            // Example: simple auto-fill city/state
            if (!shipCity.value) shipCity.value = "AutoCity";
            if (!shipState.value) shipState.value = "AutoState";
        });
    }
});
