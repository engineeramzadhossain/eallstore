document.addEventListener("DOMContentLoaded", function () {
    // Utility function to load a banner into a given container from a URL
    function loadBanner(containerId, url) {
        const container = document.getElementById(containerId);
        if (container) {
            fetch(url)
                .then(response => response.text())
                .then(html => {
                    container.innerHTML = html;
                })
                .catch(error => console.error(`Error loading ${containerId}:`, error));
        }
    }

    // Load all banner regions
    loadBanner("topBanner", "/Home/TopAds");
    loadBanner("bottomBanner", "/Home/BottomAds");
    loadBanner("leftBanner", "/Home/LeftAds");
    loadBanner("rightBanner", "/Home/RightAds");
});
