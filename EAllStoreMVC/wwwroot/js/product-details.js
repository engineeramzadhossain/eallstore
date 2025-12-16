document.addEventListener("DOMContentLoaded", async () => {

    /* ========= VARIABLES ========= */
    const productId = parseInt(document.querySelector(".btn-qty-change")?.getAttribute("data-product-id"));
    if (!productId) return;

    const qtyDisplay = document.getElementById(`qty-${productId}`);
    const addToCartBtn = document.getElementById("addToCartBtn");
    const buyNowBtn = document.getElementById("buyNowBtn");
    const btnIncrease = document.querySelector(".btn-qty-change[data-change='1']");
    const btnDecrease = document.querySelector(".btn-qty-change[data-change='-1']");
    const mainImage = document.getElementById("mainProductImage");
    const thumbnails = document.querySelectorAll(".thumbnail-images img.thumbnail-img");
    const mainWrapper = document.querySelector(".main-image-wrapper");

    /* ========= PRELOAD QUANTITY ========= */
    async function preloadQuantity() {
        try {
            const response = await fetch(`/Cart/GetProductQuantity?productId=${productId}`, { credentials: "include" });
            if (!response.ok) return;
            const data = await response.json();
            const quantity = parseInt(data.quantity) || 0;
            if (qtyDisplay) qtyDisplay.textContent = quantity;

            // Set initial button states
            setInitialButtonState(quantity);
        } catch (err) {
            console.error("Error fetching product quantity:", err);
        }
    }

    function setInitialButtonState(quantity = null) {
        const currentQty = quantity ?? (parseInt(qtyDisplay.textContent) || 0);
        if (currentQty <= 0) {
            buyNowBtn?.setAttribute("disabled", "true");
            btnDecrease?.setAttribute("disabled", "true");
        } else {
            buyNowBtn?.removeAttribute("disabled");
            btnDecrease?.removeAttribute("disabled");
        }
    }

    await preloadQuantity();

    /* ========= LENS / ZOOM ========= */
    const ZOOM_SCALE = 2;
    let isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    const lens = document.createElement("div");
    lens.className = "zoom-lens";
    lens.style.display = "none"; // hidden by default
    lens.style.position = "absolute";
    lens.style.pointerEvents = "none";
    lens.style.border = "2px solid rgba(13,110,253,0.95)";
    lens.style.borderRadius = "50%";
    lens.style.overflow = "hidden";
    lens.style.zIndex = "9999";
    lens.style.boxShadow = "0 6px 18px rgba(0,0,0,0.15)";
    lens.style.display = "flex";
    lens.style.alignItems = "center";
    lens.style.justifyContent = "center";

    const lensImg = document.createElement("img");
    lensImg.draggable = false;
    lensImg.style.position = "absolute";
    lensImg.style.top = "0";
    lensImg.style.left = "0";
    lensImg.style.userSelect = "none";
    lensImg.style.pointerEvents = "none";

    lens.appendChild(lensImg);
    mainWrapper.appendChild(lens);

    function updateLensSize() {
        if (!mainImage) return 100;
        const size = Math.min(mainImage.offsetWidth, mainImage.offsetHeight) / 3;
        lens.style.width = size + "px";
        lens.style.height = size + "px";
        return size;
    }

    function updateLensImageSrc(src) {
        if (!mainImage) return;
        lensImg.src = src;
        lensImg.style.width = mainImage.offsetWidth * ZOOM_SCALE + "px";
        lensImg.style.height = mainImage.offsetHeight * ZOOM_SCALE + "px";
    }

    function getPointerPos(evt, rect) {
        let clientX, clientY;
        if (evt.touches && evt.touches.length) {
            clientX = evt.touches[0].clientX;
            clientY = evt.touches[0].clientY;
        } else {
            clientX = evt.clientX;
            clientY = evt.clientY;
        }
        return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function moveLens(e) {
        e.preventDefault();
        const rect = mainImage.getBoundingClientRect();
        const lensW = parseFloat(lens.style.width);
        const lensH = parseFloat(lens.style.height);

        let pos = getPointerPos(e, rect);
        let x = Math.min(Math.max(pos.x, 0), rect.width);
        let y = Math.min(Math.max(pos.y, 0), rect.height);

        let lensLeft = Math.max(Math.min(x - lensW / 2, rect.width - lensW), 0);
        let lensTop = Math.max(Math.min(y - lensH / 2, rect.height - lensH), 0);

        lens.style.left = lensLeft + "px";
        lens.style.top = lensTop + "px";

        lensImg.style.left = -x * ZOOM_SCALE + lensW / 2 + "px";
        lensImg.style.top = -y * ZOOM_SCALE + lensH / 2 + "px";
    }

    function showLens() { lens.style.display = "flex"; }
    function hideLens() { lens.style.display = "none"; }

    function enablePointerZooming() {
        if (!mainWrapper || !mainImage) return;

        if (!isTouchDevice && window.innerWidth > 768) {
            mainWrapper.addEventListener("mouseenter", () => {
                updateLensImageSrc(mainImage.src);
                updateLensSize();
                showLens();
            });
            mainWrapper.addEventListener("mousemove", moveLens);
            mainWrapper.addEventListener("mouseleave", hideLens);
        } else {
            let active = false;
            mainWrapper.addEventListener("click", (e) => {
                const rect = mainImage.getBoundingClientRect();
                const pos = getPointerPos(e, rect);
                if (pos.x < 0 || pos.y < 0 || pos.x > rect.width || pos.y > rect.height) return;

                active = !active;
                updateLensImageSrc(mainImage.src);
                updateLensSize();
                if (active) moveLens(e);
                active ? showLens() : hideLens();
            });

            mainWrapper.addEventListener("touchmove", (e) => {
                if (lens.style.display !== "flex") return;
                moveLens(e);
            });
        }
    }

    if (mainImage) {
        mainImage.addEventListener("load", () => {
            updateLensSize();
            updateLensImageSrc(mainImage.src);
        });

        window.addEventListener("resize", () => {
            updateLensSize();
            updateLensImageSrc(mainImage.src);
        });
    }

    enablePointerZooming();

    /* ========= THUMBNAIL CLICK ========= */
    if (thumbnails && thumbnails.length) {
        thumbnails.forEach(thumb => {
            thumb.addEventListener("click", () => {
                thumbnails.forEach(t => t.classList.remove("active"));
                thumb.classList.add("active");

                const newSrc = thumb.getAttribute("src") || thumb.dataset.src;
                if (newSrc) {
                    mainImage.src = newSrc;
                    mainImage.addEventListener("load", function _onLoad() {
                        updateLensImageSrc(newSrc);
                        mainImage.removeEventListener("load", _onLoad);
                    });
                    updateLensImageSrc(newSrc);
                }
                thumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            });
        });
    }

    /* ========= QUANTITY HANDLING ========= */
    async function updateQuantity(change) {
        try {
            const response = await fetch("/Cart/UpdateQuantity", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ pid: productId, change })
            });
            const data = await response.json();
            if (data.success) {
                if (qtyDisplay) qtyDisplay.textContent = data.quantity;

                setInitialButtonState(data.quantity);
                window.cartQuantity?.updateCartCount?.(data.totalCount);
                showToast("Product quantity updated!");
            } else showToast("Failed to update quantity.", "danger");
        } catch (err) {
            console.error(err);
            showToast("Error updating quantity.", "danger");
        }
    }

    btnIncrease?.addEventListener("click", () => updateQuantity(1));
    btnDecrease?.addEventListener("click", () => updateQuantity(-1));

    /* ========= ADD TO CART / BUY NOW ========= */
    addToCartBtn?.addEventListener("click", () => {
        window.location.href = "/Home/Index"; // placeholder
    });

    buyNowBtn?.addEventListener("click", async () => {
        try {
            const currentQty = parseInt(qtyDisplay.textContent) || 0;
            if (currentQty <= 0) { showToast("Your cart is empty! Please add product first.", "warning"); return; }
            const res = await fetch("/Account/IsAuthenticated", { credentials: "include" });
            const data = await res.json();
            if (data.authenticated) window.location.href = "/Cart/Cart";
            else window.location.href = "/Account/Login?ReturnUrl=/Cart/Cart";
        } catch {
            window.location.href = "/Account/Login?ReturnUrl=/Cart/Cart";
        }
    });

    /* ========= TOAST FUNCTION ========= */
    function showToast(message, type = "success") {
        let toastContainer = document.getElementById("toastContainer");
        if (!toastContainer) {
            toastContainer = document.createElement("div");
            toastContainer.id = "toastContainer";
            toastContainer.style.position = "fixed";
            toastContainer.style.top = "1rem";
            toastContainer.style.right = "1rem";
            toastContainer.style.zIndex = "99999";
            document.body.appendChild(toastContainer);
        }

        const toastEl = document.createElement("div");
        toastEl.className = `toast align-items-center text-white bg-${type} border-0`;
        toastEl.setAttribute("role", "alert");
        toastEl.setAttribute("aria-live", "assertive");
        toastEl.setAttribute("aria-atomic", "true");
        toastEl.style.minWidth = "200px";

        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        `;

        toastContainer.appendChild(toastEl);
        const bsToast = new bootstrap.Toast(toastEl);
        bsToast.show();
        bsToast._element.addEventListener("hidden.bs.toast", () => toastEl.remove());
    }

});
