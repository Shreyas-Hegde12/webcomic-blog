// for random comic button
const comicDataElement = document.getElementById("comic-links-data");
const comicLinks = JSON.parse(comicDataElement.textContent);

const comictitle = document.getElementById("comic-title");
const previousComic = document.querySelector(".nav-prev-btn a");
const nextComic = document.querySelector(".nav-next-btn a");
const isMobile = screen.width < 650;

// Random Comic
function LuckyLink() {
  let destination, lucky;
  do {
    lucky = Math.floor(Math.random() * comicLinks.length);
    destination = comicLinks[lucky];
  } while (
    new URL(destination, window.location.origin).pathname ===
    window.location.pathname
  );

  animateWithClass(".nav-random-btn", "shake-btn", 900);
  delayLink(destination, 1000);
}

// featured comics - home page
const featured = [
  { url: "/comic/shooting-stars", image: "022_shooting_stars.webp" },
  { url: "/comic/puppy-tale", image: "021_puppy_tale.webp" },
];

// pick a comic for home page
function comicPick() {
  const ranNo = Math.floor(Math.random() * featured.length);
  let ranNo2 = Math.floor(Math.random() * featured.length);

  while (ranNo === ranNo2) ranNo2 = Math.floor(Math.random() * featured.length);

  const link1 = isMobile ? ".featured-comic.mobile" : ".featured-comic.laptop";
  const link2 = isMobile
    ? ".featured-comic.mobile.two"
    : ".featured-comic.laptop.two";
  const img1 = isMobile
    ? ".featured-comic.mobile > img"
    : ".featured-comic.laptop > img";
  const img2 = isMobile
    ? ".featured-comic.mobile.two > img"
    : ".featured-comic.laptop.two > img";

  document.querySelector(link1).href = featured[ranNo]["url"];
  document.querySelector(link2).href = featured[ranNo2]["url"];
  document.querySelector(img1).src =
    "/assets/thumbnails/" + featured[ranNo]["image"];
  document.querySelector(img2).src =
    "/assets/thumbnails/" + featured[ranNo2]["image"];
}

// carousel data
const emojis = [
  { name: "shy", src: "/assets/images/shy.webp" },
  { name: "wow", src: "/assets/images/wow.webp" },
  { name: "egg", src: "/assets/images/egg.webp" },
  { name: "what", src: "/assets/images/what.webp" },
  { name: "omg", src: "/assets/images/omg.webp" },
];

// Replace Emoji Text with its Emojis
!(function () {
  toEmoji();
})();

// Upgraded toEmoji Function - Now accepts a specific container!
function toEmoji(container = document.body) {
  // If we pass a specific box, only search that box. Otherwise, search the whole body.
  let theText = container.innerHTML;

  theText = theText.replace(
    /!shy/gi,
    "<img src='/assets/images/shy.webp' class='emoji-settings' alt='emoji shy'/>",
  );
  theText = theText.replace(
    /!omg/gi,
    "<img src='/assets/images/omg.webp' class='emoji-settings' alt='emoji omg'/>",
  );
  theText = theText.replace(
    /!stars/gi,
    "<img src='/assets/images/stars.webp' class='emoji-settings' alt='emoji stars'/>",
  );
  theText = theText.replace(
    /!wow/gi,
    "<img src='/assets/images/wow.webp' class='emoji-settings'  alt='emoji wow'/>",
  );
  theText = theText.replace(
    /!egg/gi,
    "<img src='/assets/images/egg.webp' class='emoji-settings'  alt='emoji egg'/>",
  );

  container.innerHTML = theText;
}

// Carousel
function startCarousel(n = emojis.length) {
  let i = 1;
  const carousel = document.querySelector(".emoji-carousel");

  const carouselInterval = setInterval(function () {
    if (i == 1) {
      carousel.classList.add("animate-carousel");
    }
    if (i == n) {
      i = 0;
    }
    carousel.src = emojis[i].src;
    i++;
  }, 3000);
}

const isDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;

let frogInterval;

// On DOM content Load
document.addEventListener("DOMContentLoaded", function () {
  loadFonts();

  if (comictitle) {
    polishComicPage();
  }

  if (document.querySelector("#this-is-home-page")) {
    comicPick();
    polishHomePage();
  } else if (document.querySelector("#this-is-games-page")) {
    sizeTracker();
  } else if (document.querySelector("#this-is-story-page")) {
  } else if (document.querySelector("#this-is-about-page")) {
  } else if (document.querySelector("#this-is-sketches-page")) {
    scrollArrows();
  } else if (document.querySelector("#extras-page")) {
    // doomScrollMobileDemo();
    tabSwitch();
    renderCards();
  }

  const currentPath = window.location.pathname;

  document.querySelectorAll(".desktop-menu ul > li a")?.forEach((link) => {
    if (link.getAttribute("href") === currentPath) {
      link.parentElement.classList.add("active");
    }
  });
});

// On Page Load
window.onload = function () {
  if (document.querySelector("#this-is-home-page")) {
    if (isMobile) {
      startCarousel();
    }
  }
};

function loadFonts() {
  const link = document.createElement("link");
  link.href =
    "https://fonts.googleapis.com/css2?family=Acme&family=Open+Sans&family=Sedan&display=swap";
  link.rel = "stylesheet";
  link.type = "text/css";
  link.media = "all";
  document.head.appendChild(link);
}

function loadScript(src) {
  const script = document.createElement("script");
  script.src = src;
  document.body.appendChild(script);
}

function polishComicPage() {
  // a. comic title and alt
  // document.querySelector('.comic-img').title = comictitle.innerHTML;

  // b. tweet links
  const COMIC_URL = window.location.origin + window.location.pathname;
  const TWEET_TEXT = "A comic by @short_comix";
  const tweetHref =
    "https://twitter.com/share?url=" + COMIC_URL + "&text=" + TWEET_TEXT;
  document.querySelector(".tweet").href = tweetHref;

  // c. gmail comments
  if (window.location.pathname == "/2021/09/whythehell/") {
    document.querySelector(".gmail-comments").style.display = "block";
  }

  // d. mobile menu stick to bottom for small squarey comics
  if (document.querySelector(".sq") !== null) {
    const mobmenu = document.querySelector("#open-mobile-menu");
    mobmenu.style.position = "absolute";
    mobmenu.style.top =
      document.querySelector(".social-icons").getBoundingClientRect().top +
      "px";
  }

  // e. Keyboard Comic Navigation
  if (window.innerWidth > 800) {
    document.addEventListener("keydown", (e) => {
      if (
        e.key == "ArrowLeft" &&
        previousComic?.pathname != location.pathname
      ) {
        window.open(previousComic.href, "_self");
      }
      if (e.key == "ArrowRight" && nextComic?.pathname != location.pathname) {
        window.open(nextComic.href, "_self");
      }
    });
  }
}

function polishHomePage() {
  // a. Preload Images
  const police_car_img = document.querySelector("#animated-car").src;
  preloadImage(police_car_img);
  // emojis.forEach(image => { preloadImage(image.src); });

  if (screen.width < 650)
    document.querySelector(".mobile-header").classList.remove("not-home");

  // b. Carousel Position Settings
  const toh = window.innerHeight / 2;
  const toph = toh - (0 * toh) / 100;
  document.querySelector(".carousel").style.top = toph + "px";

  // c. Frog Pic Change every x seconds
  const frog = isMobile
    ? document.querySelector("#frog-pic")
    : document.querySelector("#d-frog-pic");

  const frogImages = ["/assets/images/frog2.webp", "/assets/images/frog1.webp"];
  preloadImage(
    "https://res.cloudinary.com/dzss5ged8/image/upload/v1742934877/frog-dead---_teafct.png",
  );
  let i = 0;
  frogInterval = setInterval(() => {
    if (i === frogImages.length) {
      i = 0;
    }
    frog.src = frogImages[i];
    i++;
  }, 1000);

  let scrollFrame = null;
  function updateScrollUi() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = null;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const scrolled = window.scrollY / maxScroll;

      if (window.innerWidth <= 650) {
        // const elem = document.querySelector("#open-mobile-menu");
        // if (elem) {
        //   const shouldHide = scrolled > 0.65;
        //   elem.style.transform = shouldHide
        //     ? "translateX(-50%) scale(0)"
        //     : "translateX(-50%) scale(1)";
        //   elem.style.pointerEvents = shouldHide ? "none" : "auto";
        // }
      }

      if (window.innerWidth > 800) {
        const elem = document.querySelector("#coffee-cup-menu");
        if (elem) {
          const shouldHide = scrolled > 0.63;
          elem.style.opacity = shouldHide ? "0" : "1";
          elem.style.pointerEvents = shouldHide ? "none" : "auto";
        }
      }
    });
  }

  if (window.innerWidth <= 650) {
    window.addEventListener("scroll", updateScrollUi, { passive: true });
  }
  // for laptop screens
  if (window.innerWidth > 800) {
    window.addEventListener("scroll", updateScrollUi, { passive: true });

    document.querySelectorAll(".hover-box")?.forEach((box) => {
      let rect = box.getBoundingClientRect();

      const updateRect = () => {
        rect = box.getBoundingClientRect();
      };

      window.addEventListener("resize", updateRect);

      box.addEventListener("mousemove", (e) => {
        const offsetX = Math.max(
          Math.min(e.clientX - rect.left - rect.width / 2, 115),
          -30,
        );

        const offsetY = Math.max(Math.min(e.clientY - rect.top, 90), 10);

        box.style.setProperty("--x", `${offsetX / 2}px`);
        box.style.setProperty("--y", `${offsetY / 2}px`);
      });

      box.addEventListener("mouseleave", () => {
        box.style.setProperty("--x", "0px");
        box.style.setProperty("--y", "0px");
      });
    });
  }

  // e. Load 1st Youtube Video Thumbnail
  const thumbnail = isMobile ? ".tv-embed img" : ".d-tv-embed img";
  const elem = document.querySelector(thumbnail);

  const load_after = isMobile ? 0 : 500;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        preloadImage(elem.src);

        setTimeout(() => {
          watchVideo();
        }, load_after);

        observer.disconnect();
      }
    });
  });
  const target = isMobile ? "#change" : "#d-change";
  const targetElem = document.querySelector(target);
  if (1 && targetElem) observer.observe(targetElem);
}

// Configure Disqus
function disqusConfig() {
  // a. Load the Disqus embed script
  document.getElementById("disqus_thread").innerHTML = "";
  let disqusscript = document.createElement("script");
  disqusscript.src = `https://shortcomix.disqus.com/embed.js`;
  disqusscript.setAttribute("data-timestamp", +new Date());
  disqusscript.async = true;
  document.body.appendChild(disqusscript);
}

// Comment Section
function commentsSection() {
  const cmts = document.querySelector("#cmts");
  const cmtsOpen = cmts.style.display === "block";

  if (!cmtsOpen) {
    cmts.style.display = "block";
    document.querySelector(".open-comments-section p").innerHTML =
      "Hide Comments";
    document.querySelector(".social-icons").style.display = "none";
    // document.querySelector('#open-mobile-menu').style.display="none";
    document.getElementById("disqus_thread").style.display = "block";

    // Scroll Down to bring comments into view
    window.scrollBy({
      top: 300,
      left: 0,
      behavior: "smooth",
    });
    // Configure Disqus
    disqusConfig();
  } else {
    cmts.style.display = "none";
    document.querySelector(".open-comments-section p").innerHTML =
      "Show Comments";
    document.querySelector(".social-icons").style.display = "flex";
    // document.querySelector('#open-mobile-menu').style.display="flex";
    document.getElementById("disqus_thread").style.display = "none";
  }
}
function createLiquidReveal({
  element,
  originX = 50,
  originY = 90,
  speed = 1,
  easing = (t) => t * t * (3 - 2 * t),
} = {}) {
  const revealElement =
    typeof element === "string" ? document.querySelector(element) : element;

  if (!revealElement) return null;

  let animationFrame = null;
  let animationId = 0;

  let currentRadius = 0;
  let isOpen = false;

  // ---------------------------------------------------------
  // Get the radius required to completely cover the viewport
  // ---------------------------------------------------------

  function getMaximumRadius() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    const centerX = width * (originX / 100);
    const centerY = height * (originY / 100);

    return Math.max(
      Math.hypot(centerX, centerY),
      Math.hypot(width - centerX, centerY),
      Math.hypot(centerX, height - centerY),
      Math.hypot(width - centerX, height - centerY),
    );
  }

  // ---------------------------------------------------------
  // Apply the liquid boundary
  // ---------------------------------------------------------

  function setRadius(radius) {
    currentRadius = radius;

    revealElement.style.setProperty("--reveal-radius", `${radius}px`);
  }

  // ---------------------------------------------------------
  // Animate the liquid
  // ---------------------------------------------------------

  function animateLiquid(opening) {
    cancelAnimationFrame(animationFrame);

    const thisAnimation = ++animationId;

    const startRadius = currentRadius;

    const targetRadius = opening ? getMaximumRadius() : 0;

    const distance = Math.abs(targetRadius - startRadius);

    const duration = Math.max(500, Math.min(850, (distance * 1.35) / speed));

    const startTime = performance.now();

    function frame(now) {
      if (thisAnimation !== animationId) {
        return;
      }

      const elapsed = now - startTime;

      let progress = Math.min(elapsed / duration, 1);

      progress = easing(progress);

      const radius = startRadius + (targetRadius - startRadius) * progress;

      setRadius(radius);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(frame);
      } else {
        setRadius(targetRadius);

        if (!opening) {
          /*
           * Fully closed.
           * Remove the open state only AFTER the
           * liquid has completely disappeared.
           */
          revealElement.classList.remove("open");

          document.body.style.overflow = "";
        }
      }
    }

    animationFrame = requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------
  // Open / close
  // ---------------------------------------------------------

  function open() {
    isOpen = true;

    /*
     * Make the full-screen element exist FIRST.
     *
     * Its contents are already at their final positions.
     */
    revealElement.classList.add("open");

    document.body.style.overflow = "hidden";

    /*
     * Start exactly from wherever the liquid currently is.
     * This preserves interrupted-animation behavior.
     */
    animateLiquid(true);
  }

  function close() {
    isOpen = false;

    /*
     * Keep the element open while the liquid flows back out.
     */
    revealElement.classList.add("open");

    document.body.style.overflow = "hidden";

    animateLiquid(false);
  }

  // ---------------------------------------------------------
  // Initial state
  // ---------------------------------------------------------

  setRadius(0);

  revealElement.classList.remove("open");

  // ---------------------------------------------------------
  // Recalculate correctly when viewport changes
  // ---------------------------------------------------------

  window.addEventListener(
    "resize",
    function () {
      if (!isOpen) {
        return;
      }

      /*
       * If the menu is currently open and the device rotates,
       * preserve the current visual progress.
       */
      const maximumRadius = getMaximumRadius();

      if (currentRadius > maximumRadius) {
        setRadius(maximumRadius);
      }
    },
    { passive: true },
  );

  // ---------------------------------------------------------
  // Public controls
  // ---------------------------------------------------------

  return {
    open,
    close,

    toggle() {
      if (isOpen) {
        close();
      } else {
        open();
      }
    },

    isOpen() {
      return isOpen;
    },
  };
}

/* =========================================================
   MOBILE MENU
   ========================================================= */

const mobileReveal = createLiquidReveal({
  element: ".mobile-menu",

  // EXACT same origin as the original
  originX: 50,
  originY: 90,
});

/* =========================================================
   KEEP EXISTING MOBILE MENU API
   ========================================================= */

function mobileMenu(status) {
  if (!mobileReveal) return;

  status = Boolean(status);

  if (status) {
    mobileReveal.open();
  } else {
    mobileReveal.close();
  }
}

// ---------------------------------------------------------
// Open-Close Coffee Cup Menu for big screens
// ---------------------------------------------------------

let spillMenuOpen = false;

const spillReveal = createLiquidReveal({
  element: ".spill",
  originX: 90,
  originY: 85,

  speed: 5,
});

function spillMenu() {
  if (!spillReveal) return;

  spillMenuOpen = !spillMenuOpen;

  if (spillMenuOpen) {
    spillReveal.open();
  } else {
    spillReveal.close();
  }

  animateWithClass("#coffee-cup-menu", "soft-touch-btn");
}

function openSearch() {
  const searchBar = document.querySelector("#comic-search-bar");
  const input = document.querySelector("#comic-search-input");
  const results = document.querySelector(".search-results");
  const blurredBackground = document.querySelector(
    ".search-background-blurred",
  );

  document.body.classList.add("stop-scrolling");

  searchBar.style.display = "flex";
  results.style.display = "flex";
  blurredBackground.style.display = "block";

  // Focus the input
  input.focus();

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      blurredBackground.style.backdropFilter = "blur(8px)";
    });
  });
}

function closeSearch() {
  const searchBar = document.querySelector("#comic-search-bar");
  const results = document.querySelector(".search-results");
  const blurredBackground = document.querySelector(
    ".search-background-blurred",
  );
  document.body.classList.remove("stop-scrolling");

  // Hide the UI immediately
  searchBar.style.display = "none";
  results.style.display = "none";

  // Start the blur-out transition
  blurredBackground.style.backdropFilter = "blur(0px)";

  blurredBackground.addEventListener(
    "transitionend",
    () => {
      blurredBackground.style.display = "none";
    },
    { once: true },
  );
}

document.querySelector("#comic-search-bar").style.display = "none";
document.querySelector(".search-results").style.display = "none";
document.querySelector(".search-background-blurred").style.display = "none";

// Game Page
function sizeTracker() {
  const blueBox = document.querySelector("#blue-box");
  const redBox = document.querySelector("#red-box");

  if (!blueBox || !redBox) return;

  const sizetrack = setInterval(() => {
    const blue = blueBox.getBoundingClientRect();
    const red = redBox.getBoundingClientRect();

    if (
      Math.abs(blue.width - red.width) <= 1 &&
      Math.abs(blue.height - red.height) <= 2
    ) {
      clearInterval(sizetrack);
      fireAlert();
    }
  }, 10);
}

// Story Page
function magnifyLens() {
  document
    .querySelector("#try-pass-input")
    .addEventListener("touchstart", (e) => {
      e.stopPropagation();
    });

  document
    .querySelector("#try-pass-submit")
    .addEventListener("touchstart", (e) => {
      e.stopPropagation();
      tryPassword();
    });

  const image = document.querySelector(".zoom-container img");
  const lens = document.querySelector(".zoom-container > .lens");
  const lensContainer = document.querySelector(".zoom-container");
  const touchContainer = document.querySelector(".the-map");

  const cx = 1.8;
  const cy = 1.8;

  lens.style.backgroundImage = "url(" + image.getAttribute("data-src") + ")";

  // Measure once during initialization.
  lens.style.backgroundSize = `${cx * image.offsetWidth}px ${cy * image.offsetHeight}px`;

  let startPointerX = 0;
  let startPointerY = 0;

  let startLensX = 0;
  let startLensY = 0;

  // Cached dimensions.
  let containerWidth = 0;
  let containerHeight = 0;
  let lensWidth = 0;
  let lensHeight = 0;

  function updateDimensions() {
    containerWidth = lensContainer.offsetWidth;
    containerHeight = lensContainer.offsetHeight;
    lensWidth = lens.offsetWidth;
    lensHeight = lens.offsetHeight;
  }

  function startZoom(e) {
    if (
      e.target.tagName === "INPUT" ||
      e.target.tagName === "TEXTAREA" ||
      (e.touches && e.touches.length > 1)
    ) {
      return;
    }

    touchContainer.style.cursor = "grabbing";
    lensContainer.style.cursor = "grabbing";

    e.preventDefault();

    // Dimensions are read once when dragging starts.
    updateDimensions();

    if (e.touches) {
      startPointerX = e.touches[0].clientX;
      startPointerY = e.touches[0].clientY;
    } else {
      startPointerX = e.clientX;
      startPointerY = e.clientY;
    }

    startLensX =
      parseInt(lens.style.left, 10) ||
      parseInt(window.getComputedStyle(lens).left, 10) ||
      0;

    startLensY =
      parseInt(lens.style.top, 10) ||
      parseInt(window.getComputedStyle(lens).top, 10) ||
      0;

    touchContainer.addEventListener("mousemove", moveLens);
    touchContainer.addEventListener("mouseup", endZoom);

    touchContainer.addEventListener("touchmove", moveLens, { passive: false });

    touchContainer.addEventListener("touchend", endZoom);
  }

  function moveLens(e) {
    e.preventDefault();

    let currentX;
    let currentY;

    if (e.touches) {
      currentX = e.touches[0].clientX;
      currentY = e.touches[0].clientY;
    } else {
      currentX = e.clientX;
      currentY = e.clientY;
    }

    const deltaX = currentX - startPointerX;
    const deltaY = currentY - startPointerY;

    let newLensX = startLensX + deltaX;
    let newLensY = startLensY + deltaY;

    newLensX = Math.max(0, Math.min(newLensX, containerWidth - lensWidth));

    newLensY = Math.max(0, Math.min(newLensY, containerHeight - lensHeight));

    lens.style.left = `${newLensX}px`;
    lens.style.top = `${newLensY}px`;

    lens.style.backgroundPosition = `-${cx * newLensX}px -${cy * newLensY}px`;
  }

  function endZoom() {
    touchContainer.style.cursor = "grab";
    lensContainer.style.cursor = "grab";

    touchContainer.removeEventListener("mousemove", moveLens);
    touchContainer.removeEventListener("mouseup", endZoom);
    touchContainer.removeEventListener("touchmove", moveLens);
    touchContainer.removeEventListener("touchend", endZoom);
  }

  touchContainer.addEventListener("mousedown", startZoom);
  touchContainer.addEventListener("touchstart", startZoom, { passive: false });

  window.addEventListener("resize", updateDimensions);
}

// Sketch Page
function scrollArrows() {
  const scrollContainer = document.querySelector(".sketch-tags");
  const leftBtn = document.querySelector(".scroll-btn.left");
  const rightBtn = document.querySelector(".scroll-btn.right");

  let scrollInterval;

  function startScroll(direction) {
    stopScroll();
    scrollInterval = setInterval(() => {
      scrollContainer.scrollLeft += direction * 50;
    }, 10);
  }

  function stopScroll() {
    clearInterval(scrollInterval);
  }

  leftBtn.addEventListener("mousedown", () => startScroll(-1));
  rightBtn.addEventListener("mousedown", () => startScroll(1));

  leftBtn.addEventListener("mouseup", stopScroll);
  rightBtn.addEventListener("mouseup", stopScroll);
  leftBtn.addEventListener("mouseleave", stopScroll);
  rightBtn.addEventListener("mouseleave", stopScroll);
}

// Sleep
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// delay link opening
function delayLink(url, ms, target = "") {
  sleep(ms).then(() => {
    if (target == "blank") {
      window.open(url, "_blank");
    } else {
      window.location.href = url;
    }
  });
}

// Apply and remove animation class
function animateWithClass(applyTo, animationClass) {
  const el =
    applyTo instanceof HTMLElement ? applyTo : document.querySelector(applyTo);

  if (!el) return;

  el.classList.remove(animationClass);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.classList.add(animationClass);

      el.addEventListener(
        "animationend",
        () => {
          el.classList.remove(animationClass);
        },
        { once: true },
      );
    });
  });
}

// copy to clipboard
function clipboard(text) {
  let copyText = text;

  // If text says 'copylink' then copy page URL instead
  if (text === "copylink") {
    copyText = window.location.origin + window.location.pathname;
  }

  // Write to clipboard
  navigator.clipboard.writeText(copyText);
}

// nav to previous page
function navBack() {
  const referrer = document.referrer;
  const sameSite =
    referrer && new URL(referrer).origin === window.location.origin;

  if (sameSite && referrer != window.location.href) {
    sleep(1000).then(() => {
      window.location.href = referrer;
      // history.back();
    });
  } else {
    sleep(1000).then(() => {
      window.location.href = "/";
    });
  }
}

// nav to previous page -  button on click
function backBtnClick(targetBtn) {
  navigator.vibrate(15);
  targetBtn.classList.remove("tooltip");
  animateWithClass(".back-btn", "soft-touch-btn");
  navBack();
}

// preload images
function preloadImage(url) {
  const link = document.createElement("link");
  link.href = url;
  link.rel = "preload";
  link.as = "image";
  document.head.appendChild(link);
}

// Signal copy to user
function signalCopy(buttonId, whatToSay) {
  document.querySelector(buttonId).innerHTML =
    `<span id="signaling-copy"> ${whatToSay} </span>`;
}

// download file
async function download(resource) {
  const res = await fetch(resource);

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "easter-card.png";
  a.click();

  URL.revokeObjectURL(url);
}

// Like Animation
function likeAnimation() {
  const root = document.querySelector(":root");

  // a. Set scale for mobile devices
  if (window.innerWidth < 650) {
    const hscale = (window.innerWidth / 460) * 1.28;
    const tscale = (window.innerWidth / 460) * 1.15;
    root.style.setProperty("--like-card-scale", hscale);
    root.style.setProperty("--like-msg-scale", tscale);
  }

  // b. Initialize animation properties
  root.style.setProperty("--like-btn-animation", "like_plus_one 2s 1");
  root.style.setProperty("--like-card-zIndex", "500");

  // c. Show message after delay
  sleep(2000).then(() => {
    document.querySelector(":root").style.setProperty("--like-msg-appear", "1");
  });

  // d. Stop frog animation and replace with dead frog
  clearInterval(frogInterval);
  const deadFrogUrl =
    "https://res.cloudinary.com/dzss5ged8/image/upload/v1742934877/frog-dead---_teafct.png";
  document.querySelector("#frog-pic").src = deadFrogUrl;
  document.querySelector("#d-frog-pic").src = deadFrogUrl;
}

let count = 0;
let isFrogAnimating = false;

const messageMap = {
  1: () => {
    document
      .querySelectorAll("#journey-text, #d-journey-text")
      .forEach((el) => {
        el.innerHTML = "Welcome to easter egg. Keep Tapping.";
      });
    // document.querySelectorAll("#frog-pic, #d-frog-pic").forEach((img) => {
    //   img.classList.add("frog-haunt");
    //   img.classList.add("fade-in");
    //   clearInterval(frogInterval);
    //   const deadFrogUrl =
    //     "https://res.cloudinary.com/dzss5ged8/image/upload/v1742934877/frog-dead---_teafct.png";
    //   img.src = deadFrogUrl;
    // });
  },
  2: () => {
    document
      .querySelectorAll("#journey-text, #d-journey-text")
      .forEach((el) => {
        el.innerHTML = "Frog died when you tapped it.";
      });
  },
  3: () => {
    document
      .querySelectorAll("#journey-text, #d-journey-text")
      .forEach((el) => {
        el.innerHTML = "Welcome to our killers gang..";
      });

    document
      .querySelectorAll("#music iframe, #d-music iframe")
      .forEach((el) => {
        el.src =
          "https://res.cloudinary.com/dzss5ged8/video/upload/v1768154087/kgf_chapter_1_rfwbxv.mp3";
      });

    if (window.innerWidth <= 650) {
      document.querySelector("#music").style.display = "block";
    } else {
      document.querySelector("#d-music").style.display = "block";
    }
  },
  4: () => {
    document.querySelectorAll("#music, #d-music").forEach((el) => {
      el.style.display = "none";
    });
    bringThanosHandToView();
  },
};

function frogClick() {
  if (isFrogAnimating) return;

  const isMobile = window.innerWidth <= 650;
  const frogClass = isMobile
    ? ".frog-like-btn.mobile"
    : ".frog-like-btn.laptop";

  const frogImgs = document.querySelectorAll("#frog-pic, #d-frog-pic");
  const textSections = document.querySelectorAll(
    "#frog-text-section, .d-frog-text",
  );
  const tapCounts = document.querySelectorAll("#tap-count, #d-tap-count");

  if (count === 0) {
    isFrogAnimating = true;
    navigator.vibrate([10, 80, 15, 100, 10]);

    frogImgs.forEach((img) => img.classList.add("frog-die"));
    textSections.forEach((txt) => (txt.innerHTML = "Oh no... you killed him."));

    setTimeout(() => {
      frogImgs.forEach((img) => {
        img.classList.remove("frog-die");
        img.classList.add("fade-in");
        img.style.filter = "contrast(2) saturate(0) opacity(0.2)";
        clearInterval(frogInterval);
      });
      textSections.forEach((txt) => {
        txt.innerHTML = "Thank you for liking the site!";
        // txt.innerHTML = "Wait... He's back?";
        txt.classList.add("fade-in");
      });
      isFrogAnimating = false;
    }, 3000);
  } else {
    animateWithClass(frogClass, "soft-touch-btn");

    tapCounts.forEach((tc) => (tc.innerHTML = "Tap : " + count));

    if (isMobile) {
      document.querySelector(".easter").style.display = "block";
    } else {
      document.querySelector(".d-easter").style.display = "block";
      if (count === 1) {
        document.querySelector(".d-frog-text").style.display = "none";
      }
    }

    if (count === 4) {
      isFrogAnimating = true;
    }

    if (messageMap[count]) {
      messageMap[count]();
    }
  }

  if (count < 4) count++;
}

// Thanos Snap Effect
// Credits to codepen.io/akella/pen/MWGjdqx
// Credits to Elgoog - thanos sprites, audio. Thanks for inspiring.

function thanosSnap() {
  const thanosHand = ".thanos-hand";
  const thanosHandEle = document.querySelector(thanosHand);

  if (thanosHandEle.style.pointerEvents === "none") return;

  const thanosSnapAudio = new Audio(
    "https://elgoog.im/assets/p/thanos/mp3/thanos_snap_sound.mp3",
  );
  thanosSnapAudio.play();

  thanosHandEle.classList.add("animate-thanos-hand");
  navigator.vibrate([15, 150, 10, 10, 15, 40, 10]);
  sleep(2000).then(() => {
    vanishAfterSnap();
  });

  thanosHandEle.style.pointerEvents = "none";
}

function clamp(m, a, b) {
  return Math.max(a, Math.min(b, m));
}
function vanishAfterSnap() {
  const thanosDustAudio = new Audio(
    "https://elgoog.im/assets/p/thanos/mp3/thanos_dust_2.mp3",
  );
  thanosDustAudio.play();

  let datums, width, height, ctx, idata;
  const number = 32;

  const isMobile = window.innerWidth <= 650;
  const thanosSnapContainer = isMobile
    ? ".thanos.snap-container"
    : ".thanos.d-snap-container";
  const thanosSnapContent = isMobile
    ? ".thanos > .snap-content"
    : ".thanos > .d-snap-content";

  const area = document.querySelector(thanosSnapContainer);
  const content = document.querySelector(thanosSnapContent);

  area.style.position = "relative";
  area.style.overflowX = "hidden";

  // make a screenshot
  domtoimage.toPng(area).then((dataUrl) => {
    let img = new Image();
    img.src = dataUrl;

    img.onload = function () {
      let canvas = document.createElement("canvas");
      let ctx = canvas.getContext("2d");

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      let idata = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let datums = [];

      for (let i = 0; i < number; i++) {
        datums.push(ctx.createImageData(canvas.width, canvas.height));
      }

      for (let f = 0; f < canvas.width; f++) {
        for (let k = 0; k < canvas.height; k++) {
          for (let l = 0; l < 2; l++) {
            let n = 4 * (k * canvas.width + f);
            let m = Math.floor(
              number * ((0.8 * f) / canvas.width + 0.1) +
                (number / 6) * (Math.random() - 0.5),
            );
            m = clamp(m, 0, number - 1);
            for (let p = 0; p < 4; p++) {
              datums[m].data[n + p] = idata.data[n + p];
            }
          }
        }
      }

      datums.forEach((imagedata, i) => {
        let cloned = canvas.cloneNode();

        cloned.style.position = "absolute";
        cloned.style.top = "0";
        cloned.style.left = "0";
        cloned.style.pointerEvents = "none";

        area.style.transition = "all .1s ease-out ";
        cloned.style.transition = "all 1.5s ease-out " + i / number + "s";

        cloned.getContext("2d").putImageData(imagedata, 0, 0);
        area.appendChild(cloned);
        setTimeout(() => {
          let angle = (Math.random() - 0.5) * 2 * Math.PI;
          let rotateAngle = 15 * (Math.random() - 0.5);

          cloned.style.transform =
            "rotate(" +
            rotateAngle +
            "deg) translate(" +
            60 * Math.cos(angle) +
            "px," +
            60 * Math.sin(angle) +
            "px) rotate(" +
            rotateAngle +
            "deg)";
          cloned.style.opacity = 0;
          content.style.opacity = 0;
        }, 100);
      });
    };
  });

  const txtHTML = `
  <div style="width: 100%; display: flex; flex-direction: column; align-items: center; opacity: 0;" class="txt">
    
    <!-- 1. The Quote (Prominent, at the top) -->
    <p style="width: 85%; max-width: 500px; font-family: acme; font-size: min(5.5vw, 26px); text-align: center; margin-top: clamp(10px, 5%, 60px);">
      "Hope you liked the easter egg."<br>
      <span style="font-size: 0.8em; opacity: 0.8;">— Shreyas</span>
    </p>

    <!-- Container for the Card to keep the label, image, and hint visually grouped together -->
    <div style="margin-top: min(10%, 50px); display: flex; flex-direction: column; align-items: center;">
      
      <!-- 2. The Context Label (Directly above the card) -->
      <p style="width: 100%; text-align: center; font-family: sedan; font-style: italic; font-size: min(5vw, 22px); margin: 0 0 min(15%, 70px) 0; opacity: 0.9;">
        Collectible Easter Card
      </p>

      <!-- 3. The Card (Monochrome shadows to match theme) -->
      <a href="/extras/#reward-reveal" aria-label="View Easter Egg Reward" style="display: block; outline: none; cursor: pointer;">
        <img 
          src="https://res.cloudinary.com/dzss5ged8/image/upload/f_auto,q_auto/c4_klzsa9"
          style="
            width: min(75vw, 300px); 
            height: auto; 
            aspect-ratio: 16/22.3; 
            border-radius: 6px;
            filter: drop-shadow(0 10px 15px rgba(0,0,0,0.3)) drop-shadow(0 0 10px var(--gray-bg)); 
            animation: map_float 5s ease-in-out infinite; 
          " 
          alt="easter egg card preview" 
        />
      </a>

      <!-- 4. Subtle Hint (Below the card) -->
      <p class="retro-cursor" onclick="window.location.href='/extras/#reward-reveal';" style="font-family: sedan; font-style: italic; font-size: min(4vw, 18px); margin: min(10%, 40px) 0 min(10%, 60px) 0; text-align: center; opacity: 0.7; cursor: pointer;">
        (Tap to reveal)
      </p>

    </div>
  </div>
  `;

  area.style.height = "auto";

  setTimeout(() => {
    area.classList.add("flex-centered");
    area.innerHTML = txtHTML;
    area.style.overflow = "visible";

    setTimeout(() => {
      document.querySelector(".txt").classList.add("fade-in");
      setDiscoveredEgg(
        1,
        "https://res.cloudinary.com/dzss5ged8/image/upload/c4_klzsa9.png",
      );
    }, 1000);
  }, 2500);
}

let allComicJSON = [];
let searchFileLoaded = false;

// search comics
async function fetchSearchJSON() {
  try {
    const response = await fetch("/search.json");
    console.log("search file loaded");
    const data = await response.json();

    allComicJSON = data;
    searchFileLoaded = true;
  } catch (error) {
    console.error("Error fetching search.json:", error);
  }
}

function debounce(fn, delay = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

const searchComics = debounce(async function () {
  if (!searchFileLoaded) {
    await fetchSearchJSON();
  }

  const input = document.querySelector("#comic-search-input");
  const resultsDiv = document.querySelector(".search-results");

  const rawInput = input.value
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim();

  // Clear previous results
  resultsDiv.innerHTML = "";

  if (rawInput.length < 2) {
    resultsDiv.style.width = "0%";
    return;
  }

  // Filter out unhelpful small words so searching "a" doesn't match everything
  const stopWords = new Set([
    "a",
    "an",
    "the",
    "of",
    "in",
    "for",
    "to",
    "and",
    "is",
    "on",
    "with",
  ]);
  let searchWords = rawInput.split(/\s+/);
  const filteredWords = searchWords.filter((word) => !stopWords.has(word));

  if (filteredWords.length > 0) {
    searchWords = filteredWords;
  }

  // Safe Scoring Function
  function getMatchScore(query, target) {
    if (!target || !query) return 0;
    if (target === query) return 1.0;
    if (target.startsWith(query)) return 0.8;
    return 0;
  }

  try {
    const results = allComicJSON
      .map((comic) => {
        // SAFELY grab title (Checks for comic_name FIRST, then falls back)
        const rawTitle = String(comic.comic_name || comic.title || "");
        const titleWords = rawTitle
          .toLowerCase()
          .replace(/[^a-z\s]/g, "")
          .split(/\s+/);

        // SAFELY handle tags (Prevents crash if tags array is missing)
        let tags = Array.isArray(comic.tags) ? comic.tags : [];
        let totalScore = 0;
        let bestMatchedTag = null;
        let highestTagScore = 0;
        let matchedInTitle = false;

        searchWords.forEach((searchWord) => {
          let bestScoreForThisWord = 0;

          // Check Title
          titleWords.forEach((word) => {
            if (!word) return;
            const score = getMatchScore(searchWord, word) * 1.2;
            if (score > bestScoreForThisWord) {
              bestScoreForThisWord = score;
              matchedInTitle = true;
            }
          });

          // Check Tags Safely
          tags.forEach((originalTag) => {
            if (!originalTag || typeof originalTag !== "string") return;

            const safeTag = originalTag
              .toLowerCase()
              .replace(/[^a-z\s]/g, "")
              .trim();

            let tagScore = 0;
            if (safeTag === searchWord) {
              tagScore = 1.0;
            } else if (safeTag.startsWith(searchWord)) {
              tagScore = 0.8;
            } else if (
              searchWord.length >= 3 &&
              safeTag.startsWith(searchWord)
            ) {
              tagScore = 0.5;
            }

            if (tagScore > bestScoreForThisWord) {
              bestScoreForThisWord = tagScore;
              matchedInTitle = false;
            }

            // Save the original capitalized tag for the UI
            if (tagScore > highestTagScore) {
              highestTagScore = tagScore;
              bestMatchedTag = originalTag.trim();
            }
          });

          totalScore += bestScoreForThisWord;
        });

        if (totalScore === 0) return null;

        return {
          ...comic,
          title: rawTitle, // Standardize it so showSearchResults can read it
          matchScore: totalScore,
          matchedTag: matchedInTitle ? null : bestMatchedTag,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.matchScore - a.matchScore);

    showSearchResults(results);
  } catch (error) {
    console.error("Search crashed: ", error);
  }
}, 300);

function showSearchResults(searchResults) {
  const resultsDiv = document.querySelector(".search-results");
  resultsDiv.style.width = "100%";

  if (!searchResults || searchResults.length === 0) {
    resultsDiv.style.minHeight = "125px"; // Matches the 105px thumbnail + padding
    resultsDiv.style.justifyContent = "center";
    resultsDiv.style.alignItems = "center"; // Centers horizontally
    resultsDiv.innerHTML = `
			<a href="/404" class="dull-link" style="padding: 6% 8%; display: none; align-items: center; justify-content: space-between; background: var(--primary-bg); width: 100%; box-sizing: border-box;">
				<div class="details" style="text-align: left; flex-shrink: 1; max-width: 100%; display: flex; gap: 10px; flex-direction: column;">
					<p class="title" style="font-size: min(5.5vw, 28px); font-family: acme;">Secret Party</p>
					<date style="font-size: min(3.8vw, 0px); font-family: acme; opacity: 0.7;"></date>
				</div>
				<div class="thumbnail" style='background: var(--pinkish-shade); width: min(30%, 250px); height: auto; aspect-ratio: 1/1; overflow:hidden; border-radius: 10px; display: flex; justify-content: center; align-items: center;'>
					<p style='font-size: min(40vw, 160px); font-family: acme; font-weight: bold; color: #e6174b!important; padding: 0px!important; margin:0px 0px!important;'>0</p>
				</div>
			</a>
			<p style="font-family:open sans; text-align: center; width: 100%; margin: 0;"> !omg  &nbsp; No comics found. </p>
		`;
    toEmoji(resultsDiv);
    return;
  }

  resultsDiv.innerHTML = "";
  resultsDiv.style.minHeight = ""; // Matches the 105px thumbnail + padding
  resultsDiv.style.justifyContent = "";
  resultsDiv.style.alignItems = "";

  searchResults.forEach((result) => {
    const title = result.title;
    const link = result.url;
    const thumbnail = result.thumbnail;

    const matchedTagHTML = result.matchedTag
      ? `<p style="font-size: min(3.5vw,18px); opacity:0.8; font-family: acme; width: 100%; text-align: left;"># ${result.matchedTag}</p>`
      : "";

    const comicHTML = `
			<a class="search-result plain-link"
				onclick="event.preventDefault(); delayLink('${link}',1100); animateWithClass(this, 'soft-touch-btn');"
				href="/${link}"
				style="box-sizing: border-box; padding: 5% 0%; display: flex; align-items: center; justify-content: left; gap: 8%; width: auto; height: 100%; margin: 0 0 0 5%;">

				<div class="thumbnail" style="filter: saturate(0.9); width: auto; height: 90%; aspect-ratio: 1/1;">
					<img src="/${thumbnail}" alt="${title}"
						style="aspect-ratio: 1/1; width: auto; height: 100%; border-radius: 20px;"/>
				</div>

				<div class="details" style="height: 100%; width: auto; aspect-ratio: 17/14; display: flex; flex-direction: column; justify-content: center; gap: 5%; align-items: left;">
					<p class="title" style="width: 80%; text-align: left; font-size: min(5vw, 28px); font-family: acme;">${title}</p>
					${matchedTagHTML}
				</div>

			</a>
		`;

    resultsDiv.insertAdjacentHTML("beforeend", comicHTML);
  });
}

// setter to keep track of which easter eggs are discovered
function setDiscoveredEgg(index, imgUrl) {
  const STORAGE_KEY = "easter_cards";
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]").filter(
    (e) => e.index !== index,
  );

  stored.push({ index, img: imgUrl, download: imgUrl });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

// EasterPage functions

function doomScrollMobileDemo() {
  const screen = document.getElementById("screen");
  const shorts = document.getElementById("shorts");
  const overlay = document.querySelector(".overlay");
  const section = document.querySelector(".doom-section");
  const pageContent = document.querySelector(".page");
  const caller = document.querySelector(".nav-logo");

  const vid1 = document.getElementById("vid1");
  const vid2 = document.getElementById("vid2");
  const repeatVisit = false; // localStorage.getItem('doom-scroll-page-repeat-visit-status') === 'true';

  let started = false;
  let scrolled = false;

  if (repeatVisit || window.location.hash === "#reward-reveal") {
    return;
  } else {
    localStorage.setItem("doom-scroll-page-repeat-visit-status", "true");
  }

  setTimeout(() => {
    if (scrolled) return;
    shorts.scrollBy({
      top: screen.clientHeight,
      behavior: "smooth",
    });
    playnextreel();
  }, 12000);

  screen.addEventListener("click", () => {
    if (started) return;
    started = true;

    screen.classList.remove("off");
    screen.querySelector(".power-text")?.remove();

    vid1.src =
      "https://www.youtube.com/embed/UPySIokNM_I?autoplay=1&mute=0&playsinline=1&controls=0";

    vid2.src =
      "https://www.youtube.com/embed/X3tr5ax78V4?playsinline=1&controls=0";

    shorts.style.display = "block";
  });

  function playnextreel() {
    // stop first, start second
    vid1.src = vid1.src.replace("autoplay=1", "autoplay=0");
    vid2.src += "&autoplay=1";

    vid2.onload = () => {
      // 2s into second short
      setTimeout(() => {
        vid2.src = vid2.src.replace("autoplay=1", "autoplay=0");
        overlay.style.opacity = "1";

        setTimeout(() => {
          section.classList.add("fade-out");
          setTimeout(() => {
            section.remove();
            caller.style.pointerEvents = "none";
          }, 1000);
        }, 1300);
      }, 3000);
    };
  }

  shorts.addEventListener("scroll", () => {
    if (scrolled) return;

    const index = Math.round(shorts.scrollTop / shorts.clientHeight);

    if (index === 1) {
      scrolled = true;

      playnextreel();
    }
  });

  section.classList.remove("none");
}

// tab switch in easter page
function tabSwitch() {
  const tabs = document.querySelectorAll(".nav-links a[data-tab]");
  const sections = document.querySelectorAll(".tab-section");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;

      sections.forEach((sec) =>
        sec.classList.toggle("active", sec.dataset.tab === target),
      );

      tabs.forEach((t) => t.classList.toggle("active", t === tab));
    });
  });
}

// easter card create from localStroage
function createCard(index, discoveredMap) {
  const modal = document.getElementById("fullViewModal");
  const modalImg = document.getElementById("fullViewImg");
  const modalDl = document.getElementById("modalDownload");
  const closeBtn = document.querySelector(".close-btn");

  modal.onclick = (e) => {
    if (e.target === modal || e.target === closeBtn) {
      modal.style.display = "none";
    }
  };

  const card = document.createElement("div");
  card.className = "card gray-bg";
  const entry = discoveredMap.get(index);

  if (entry) {
    card.classList.add("discovered");
    const img = document.createElement("img");
    img.src = entry.img;
    img.loading = "lazy";
    img.id = `card-${index}`;
    img.style.cursor = "pointer";
    img.title = "View and Download";
    img.alt = "Click to view full size and download";

    // Replaces the direct download with a full-view modal trigger
    img.addEventListener("click", () => {
      modalImg.src = entry.img;
      modal.style.display = "flex";
      // Assigns the download logic to the modal button
      modalDl.onclick = () => download(entry.download);
    });

    card.appendChild(img);
  }
  return card;
}

const TOTAL_CARDS = 8;
const STORAGE_KEY = "easter_cards";

const grid = document.getElementById("cardsGrid");

function getDiscovered() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}
function renderCards() {
  const discovered = getDiscovered();
  const discoveredMap = new Map(discovered.map((e) => [e.index, e]));
  grid.innerHTML = "";

  for (let i = 1; i <= TOTAL_CARDS; i++) {
    const a = createCard(i, discoveredMap);
    grid.appendChild(a);
  }

  updateProgress(discovered.length);
}
