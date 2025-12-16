
    document.addEventListener("DOMContentLoaded", function () {
        const scrollBtn = document.getElementById("scrollToTopBtn");

        // Show/hide button based on scroll position
        window.addEventListener("scroll", () => {
            if (document.body.scrollTop > 200 || document.documentElement.scrollTop > 200) {
        scrollBtn.classList.add("show");
            } else {
        scrollBtn.classList.remove("show");
            }
        });

        // Custom smooth scroll-to-top animation
        scrollBtn.addEventListener("click", () => {
        smoothScrollToTop(1000); // duration in milliseconds (1000ms = 1s)
        });

    // Easing scroll logic
    function smoothScrollToTop(duration) {
            const start = window.scrollY || document.documentElement.scrollTop;
    const startTime = performance.now();

    function scrollStep(currentTime) {
                const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease-out cubic function
    const ease = 1 - Math.pow(1 - progress, 3);

    window.scrollTo(0, start * (1 - ease));

    if (progress < 1) {
        requestAnimationFrame(scrollStep);
                }
            }

    requestAnimationFrame(scrollStep);
        }
    });



/*
//Get the button:
mybutton = document.getElementById("myBtn");

// When the user scrolls down 20px from the top of the document, show the button
window.onscroll = function () { scrollFunction() };

function scrollFunction() {
    if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
        mybutton.style.display = "block";
    } else {
        mybutton.style.display = "none";
    }
}

//// When the user clicks on the button, scroll to the top of the document
//function topFunction() {
//    document.body.scrollTop = 0; // For Safari
//    document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
//}*/