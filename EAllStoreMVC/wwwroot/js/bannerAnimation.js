// ✅ JavaScript: Clockwise Product Ad Animation Around Container

// Assumes container: <div id="mainContainer"></div>
// And inside it: <div id="adBannerContainer"></div> which wraps 4 divs: topAd, rightAd, bottomAd, leftAd

const bannerImages = document.querySelectorAll('.ad-image');
const bannerPositions = [
    { top: '0', left: '0' },      // top-left
    { top: '100%', left: '0' },  // bottom-left
    { top: '100%', left: '100%' }, // bottom-right
    { top: '0', left: '100%' }   // top-right
];

let currentIndex = 0;

function moveBannerImageClockwise(image) {
    const nextPos = bannerPositions[currentIndex % bannerPositions.length];

    image.style.position = 'absolute';
    image.style.transition = 'top 1s linear, left 1s linear';
    image.style.top = nextPos.top;
    image.style.left = nextPos.left;

    currentIndex++;
}

function startAdAnimation() {
    let i = 0;
    setInterval(() => {
        const img = bannerImages[i % bannerImages.length];
        moveBannerImageClockwise(img);
        i++;
    }, 2000); // Every 2s
}

document.addEventListener("DOMContentLoaded", startAdAnimation);
