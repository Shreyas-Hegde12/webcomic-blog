import { navigateTo, playAnimation, preloadImage } from "../utils/helpers.js";

import { toggleReveal } from "../utils/liquid-reveal-effect.js";

import { bringThanosHandToView } from "../utils/thanos-snap-effect.js";

/* -------------------------------------------------------------------------- */
/* Constants & Configuration                                                  */
/* -------------------------------------------------------------------------- */

const FEATURED_COMICS = [
  {
    url: "/comics/shooting-stars",
    image: "022-shooting-stars.webp",
    title: "Shooting Stars",
  },
  {
    url: "/comics/puppy-tale",
    image: "021-puppy-tale.webp",
    title: "Puppy Tale",
  },
];

const FROG_IMAGES = ["/media/images/frog2.webp", "/media/images/frog1.webp"];

const VIDEO_IDS = [
  "5jmWhihqpG8?si=2FOHOr4Lyg8xyrzr",
  "nvYb2fepMko?si=VX0rqKw__En3__pU",
  "iChrTec5BsI?si=GHjUyo7V6XjiSxzF",
  "TZPtvqgbAHs?si=BdRteomzXNK6PaHq",
  "eRCSrBXMto0?rel=0",
];

const COFFEE_CUP_HIDE_THRESHOLD = 0.7;

const ICONS = {
  PLAY: `
    <svg xmlns="http://www.w3.org/2000/svg" class="tv-btn-icon" fill="#aebddf" width="800px" height="800px" style="width: 38%; height: auto; min-width: 20px; aspect-ratio: 1/1;" viewBox="0 0 56 56">
      <path d="M 13.0937 47.8398 C 14.0313 47.8398 14.8281 47.4648 15.7656 46.9258 L 43.0937 31.1289 C 45.0391 29.9805 45.7187 29.2305 45.7187 27.9883 C 45.7187 26.7461 45.0391 25.9961 43.0937 24.8711 L 15.7656 9.0508 C 14.8281 8.5118 14.0313 8.1602 13.0937 8.1602 C 11.3594 8.1602 10.2813 9.4727 10.2813 11.5118 L 10.2813 44.4649 C 10.2813 46.5039 11.3593 47.8398 13.0937 47.8398 Z"/>
    </svg>`,
  PAUSE: `
    <svg xmlns="http://www.w3.org/2000/svg" fill="#aebddf" width="800px" height="800px" style="width: 35%; height: auto; min-width: 30px; aspect-ratio: 1/1;" viewBox="0 0 256 256">
      <path d="M216,48V208a16.01833,16.01833,0,0,1-16,16H164a16.01833,16.01833,0,0,1-16-16V48a16.01833,16.01833,0,0,1,16-16h36A16.01833,16.01833,0,0,1,216,48ZM92,32H56A16.01833,16.01833,0,0,0,40,48V208a16.01833,16.01833,0,0,0,16,16H92a16.01833,16.01833,0,0,0,16-16V48A16.01833,16.01833,0,0,0,92,32Z"/>
    </svg>`,
  LOADING: `
    <svg width="35" height="35" fill="#aebddf" style="width: 35%; height: auto; min-width: 30px; aspect-ratio: 1/1;" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <style>
        .spinner_P7sC { transform-origin: center; animation: spinner_svv2 .75s infinite linear; }
        @keyframes spinner_svv2 { 100% { transform: rotate(360deg); } }
      </style>
      <path d="M10.14,1.16a11,11,0,0,0-9,8.92A1.59,1.59,0,0,0,2.46,12,1.52,1.52,0,0,0,4.11,10.7a8,8,0,0,1,6.66-6.61A1.42,1.42,0,0,0,12,2.69h0A1.57,1.57,0,0,0,10.14,1.16Z" class="spinner_P7sC"/>
    </svg>`,
};

/* -------------------------------------------------------------------------- */
/* Application State                                                          */
/* -------------------------------------------------------------------------- */

const state = {
  activeVideoIndex: 0,
  isTvSwitchedOn: false,
  isVideoPlaying: false,
  isMoreSectionOpen: false,
  frogTapCount: 0,
  isFrogAnimating: false,
  frogImageIndex: 0,
  frogIntervalId: null,
  scrollAnimationFrame: null,
};

/* -------------------------------------------------------------------------- */
/* Featured Comics                                                            */
/* -------------------------------------------------------------------------- */

function initializeFeaturedComics() {
  const comicElements = document.querySelectorAll(".featured-comic");
  if (comicElements.length < 2) return;

  const firstIndex = Math.floor(Math.random() * FEATURED_COMICS.length);
  const secondIndex = (firstIndex + 1) % FEATURED_COMICS.length;

  [firstIndex, secondIndex].forEach((comicIndex, position) => {
    const comic = FEATURED_COMICS[comicIndex];
    const element = comicElements[position];
    if (!element) return;

    element.href = comic.url;
    const thumbnail = element.querySelector("img");
    if (thumbnail) {
      thumbnail.src = `/media/thumbnails/${comic.image}`;
      thumbnail.title = comic.title;
    }
  });
}

function handleComicClick(element) {
  const image = element.querySelector("img");
  if (image) {
    playAnimation(image, "animate-soft-touch");
  }
}

/* -------------------------------------------------------------------------- */
/* Frog Animation & Easter Egg                                               */
/* -------------------------------------------------------------------------- */

function startFrogImageCycle() {
  const frogElement = document.querySelector(".frog-pic");
  if (!frogElement) return;

  state.frogIntervalId = setInterval(() => {
    frogElement.src = FROG_IMAGES[state.frogImageIndex];
    state.frogImageIndex = (state.frogImageIndex + 1) % FROG_IMAGES.length;
  }, 2000);
}

const EASTER_EGG_ACTIONS = {
  1: () => {
    const textEl = document.querySelector(".easter-text");
    if (textEl) textEl.textContent = "It's ok";
  },
  2: () => {
    const textEl = document.querySelector(".easter-text");
    if (textEl) textEl.textContent = "Bury me";
  },

  3: () => {
    bringThanosHandToView();
  },
};

function handleFrogClick() {
  if (state.isFrogAnimating) return;

  const frogBtn = document.querySelector(".frog-like-button");
  const frogImg = document.querySelector(".frog-pic");
  const frogText = document.querySelector(".frog-text");

  if (state.frogTapCount === 0) {
    state.isFrogAnimating = true;
    triggerVibration([4, 500, 3, 70, 3, 90, 3]); // [4, 80, 3, 100, 2, 70, 2]

    if (frogImg) {
      frogBtn.classList.add("frog-die");
    }

    setTimeout(() => {
      clearInterval(state.frogIntervalId);
      frogImg.src = "/media/images/frog1.webp";

      if (frogImg) {
        frogBtn.classList.remove("frog-die");
        frogBtn.classList.add("animate-fade-in");
      }

      if (frogText) {
        setTimeout(() => {
          frogText.classList.add("animate-fade-in");
          frogText.innerText = "You killed me";
        }, 800);
      }

      state.isFrogAnimating = false;
      playTears();
    }, 2200);
  } else {
    triggerVibration(3);
    if (frogBtn) {
      frogBtn.classList.remove("animate-fade-in");
      playAnimation(frogBtn, "animate-soft-touch");
    }

    const easterContainer = document.querySelector(".easter");
    if (easterContainer) easterContainer.style.display = "flex";

    if (state.frogTapCount === 1 && frogText) {
      frogText.style.display = "none";
    }

    if (state.frogTapCount === Object.keys(EASTER_EGG_ACTIONS).length) {
      state.isFrogAnimating = true;
    }

    EASTER_EGG_ACTIONS[state.frogTapCount]?.();
  }

  if (state.frogTapCount < Object.keys(EASTER_EGG_ACTIONS).length) {
    state.frogTapCount++;
  }
}

/* -------------------------------------------------------------------------- */
/* Scroll & Menu Effects                                                      */
/* -------------------------------------------------------------------------- */

function updateScrollUi() {
  if (state.scrollAnimationFrame) return;

  state.scrollAnimationFrame = requestAnimationFrame(() => {
    state.scrollAnimationFrame = null;

    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress =
      scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

    const coffeeCup = document.querySelector(".coffee-cup-menu");
    if (coffeeCup) {
      const shouldHide = scrollProgress > COFFEE_CUP_HIDE_THRESHOLD;
      coffeeCup.style.opacity = shouldHide ? "0" : "1";
      coffeeCup.style.pointerEvents = shouldHide ? "none" : "auto";
    }
  });
}

function initializeHoverBoxes() {
  if (screen.width < 1024) return;

  document.querySelectorAll(".hover-box").forEach((hoverBox) => {
    let boxRect = hoverBox.getBoundingClientRect();

    const updateRect = () => {
      boxRect = hoverBox.getBoundingClientRect();
    };

    const handleMouseMove = (event) => {
      const offsetX = Math.max(
        Math.min(event.clientX - boxRect.left - boxRect.width / 2, 115),
        -30,
      );
      const offsetY = boxRect.height / 3;

      hoverBox.style.setProperty("--x", `${offsetX / 2}px`);
      hoverBox.style.setProperty("--y", `${offsetY / 2}px`);
    };

    const resetOffset = () => {
      hoverBox.style.setProperty("--x", "0px");
      hoverBox.style.setProperty("--y", "0px");
    };

    window.addEventListener("resize", updateRect, { passive: true });
    hoverBox.addEventListener("mousemove", handleMouseMove);
    hoverBox.addEventListener("mouseleave", resetOffset);
  });
}

/* -------------------------------------------------------------------------- */
/* TV & Video Player Controls                                                 */
/* -------------------------------------------------------------------------- */

function triggerTvLoaderAnimation() {
  const tvLoader = document.querySelector(".tv-loader");
  if (!tvLoader) return;

  requestAnimationFrame(() => {
    tvLoader.classList.remove("is-animating");
    requestAnimationFrame(() => {
      tvLoader.classList.add("is-animating");
    });
  });
}

function postIframeCommand(iframe, command) {
  iframe?.contentWindow?.postMessage(
    JSON.stringify({ event: "command", func: command, args: [] }),
    "*",
  );
}

function togglePlayPause() {
  triggerVibration(5);
  state.isVideoPlaying = !state.isVideoPlaying;

  const ytVideo = document.querySelector(".tv-video");
  const watchButton = document.querySelector(".tv-btn");
  if (!ytVideo || !watchButton) return;

  const isInitialUnloadedState =
    ytVideo.src === "" && state.activeVideoIndex === 0;

  if (isInitialUnloadedState) {
    ytVideo.src = ytVideo.getAttribute("data-src") || "";
    handleInitialVideoLoad(ytVideo);
    playAnimation(watchButton, "animate-bubbly-touch");
    return;
  }

  watchButton.innerHTML = state.isVideoPlaying ? ICONS.PAUSE : ICONS.PLAY;
  playAnimation(watchButton, "animate-bubbly-touch");
  postIframeCommand(ytVideo, state.isVideoPlaying ? "playVideo" : "pauseVideo");
}

function handleInitialVideoLoad(iframe) {
  const watchButton = document.querySelector(".tv-btn");
  if (!watchButton) return;

  watchButton.innerHTML = ICONS.LOADING;

  iframe.onload = () => {
    const command = state.isVideoPlaying ? "playVideo" : "pauseVideo";
    postIframeCommand(iframe, command);
    watchButton.innerHTML = state.isVideoPlaying ? ICONS.PAUSE : ICONS.PLAY;
  };
}

function changeVideo() {
  state.isVideoPlaying = false;
  triggerTvLoaderAnimation();

  const videoUrl = `https://www.youtube-nocookie.com/embed/${VIDEO_IDS[state.activeVideoIndex]}&rel=0&enablejsapi=1`;
  const watchButton = document.querySelector(".tv-btn");
  const changeButton = document.querySelector(".tv-btn.next");
  const embed = document.querySelector(".tv-screen");

  if (!watchButton || !changeButton || !embed) return;

  triggerVibration([5, 200, 5]);
  playAnimation(changeButton, "animate-bubbly-touch");
  watchButton.innerHTML = ICONS.PLAY;

  embed.innerHTML = `
    <iframe
      class="tv-video"
      src="${videoUrl}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture;"
    ></iframe>
  `;

  const newIframe = embed.querySelector("iframe");
  if (newIframe) {
    newIframe.onload = () => {
      const command = state.isVideoPlaying ? "playVideo" : "pauseVideo";
      postIframeCommand(newIframe, command);
      watchButton.innerHTML = state.isVideoPlaying ? ICONS.PAUSE : ICONS.PLAY;
    };
  }

  state.activeVideoIndex = (state.activeVideoIndex + 1) % VIDEO_IDS.length;
}

function initializeVideoLazyLoad() {
  const tvScreen = document.querySelector(".tv-screen");
  const scanLine = document.querySelector(".tv-scanline");
  const videoThumbnail = document.querySelector(".tv-thumb");

  if (!tvScreen || !videoThumbnail) return;

  preloadImage(videoThumbnail.src);

  const videoObserver = new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;

      observer.disconnect();

      requestAnimationFrame(() => {
        if (scanLine) scanLine.classList.add("active");
      });
    },
    {
      rootMargin: "100px 0px",
    },
  );

  videoObserver.observe(tvScreen);
}

/* -------------------------------------------------------------------------- */
/* Collapsible Section                                                       */
/* -------------------------------------------------------------------------- */

function toggleMoreSection() {
  const moreButton = document.querySelector(".more-section-button");
  const hiddenSection = document.querySelector(".more-section");

  if (!moreButton || !hiddenSection) return;

  state.isMoreSectionOpen = !state.isMoreSectionOpen;

  const label = moreButton.querySelector("p");

  if (label) {
    label.textContent = state.isMoreSectionOpen ? "Less" : "More";
  }

  hiddenSection.classList.toggle("collapsed", !state.isMoreSectionOpen);

  window.location.href = "#scroll-anchor";
}

/* -------------------------------------------------------------------------- */
/* Utilities & Helper Stubs                                                  */
/* -------------------------------------------------------------------------- */

function triggerVibration(pattern) {
  if ("vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

/* -------------------------------------------------------------------------- */
/* Event Listeners Initialization                                            */
/* -------------------------------------------------------------------------- */

function bindGlobalEvents() {
  // Navigation / Scroll
  window.addEventListener("scroll", updateScrollUi, { passive: true });
  initializeHoverBoxes();

  // Featured Comics
  document
    .querySelector(".featured-comics")
    ?.addEventListener("click", (event) => {
      const comicLink = event.target.closest("a");
      if (!comicLink) return;
      event.preventDefault();
      handleComicClick(comicLink);
    });

  // TV Controls
  // document.querySelector(".tv-controls")?.addEventListener("click", (event) => {
  //   const button = event.target.closest("button");
  //   if (!button) return;
  //   if (button.classList.contains("play")) togglePlayPause();
  //   if (button.classList.contains("next")) changeVideo();
  // });

  // Frog Easter Egg
  document
    .querySelector(".frog-like-button")
    ?.addEventListener("click", handleFrogClick);

  // More Section Toggle
  document
    .querySelector(".more-section-button")
    ?.addEventListener("click", () => {
      toggleMoreSection();
      playAnimation(".more-section-button", "animate-soft-touch");
    });

  // More Section Links
  document
    .querySelector(".more-section")
    ?.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      event.preventDefault();
      navigateTo(link.href, 500);
    });

  // Coffee Cup Menu
  const coffeeCup = document.querySelector(".coffee-cup-menu");
  coffeeCup?.addEventListener("click", () => {
    toggleReveal(".menu-nav", { originX: 90, originY: 82 });
    playAnimation(coffeeCup, "animate-soft-touch");
  });
}

const heroes = [
  "/media/images/stickers/wow.webp",
  "/media/images/stickers/omg.webp",
  "/media/images/stickers/shy.webp",
];

function startCarousel(n = heroes.length) {
  let i = 0;
  const carousel = document.querySelector(".hero-image");

  const carouselInterval = setInterval(function () {
    if (i == 0) {
      carousel.classList.add("animate-carousel");
    }
    if (i == n) {
      i = 0;
    }

    carousel.src = heroes[i];
    i++;
  }, 3000);
}
// startCarousel();

// Top-level module execution
initializeFeaturedComics();
startFrogImageCycle();

// const heroImage = document.querySelector(".hero-image");
// const heroBg = document.querySelector(".hero-background");
// if (heroImage && heroBg) {
//   preloadImage(heroImage.src);
//   preloadImage(heroBg.getAttribute("data-bg-url"));
// }

// heroes.forEach((hero) => {
//   preloadImage(hero);
// });

const animatedCar = document.querySelector(".animated-car");
if (animatedCar) {
  preloadImage(animatedCar.src);
}

// initializeVideoLazyLoad();
bindGlobalEvents();

(() => {
  document.querySelectorAll(".radial-menu").forEach((el) => {
    if (el.dataset.radialInit) return;

    let links;

    try {
      links = JSON.parse(el.dataset.links || "[]");
    } catch (error) {
      console.error("Invalid data-links JSON:", el, error);
      return;
    }

    if (!Array.isArray(links)) return;

    el.dataset.radialInit = "true";

    const overlay = document.createElement("div");
    overlay.className = "radial-menu-overlay";
    document.body.appendChild(overlay);

    const bubbles = links.slice(0, 4).map(([label, href], i) => {
      const a = document.createElement("a");
      a.className = "radial-bubble";
      a.textContent = label;
      a.href = href;
      a.style.setProperty("--delay", `${i * 160}ms`); // 85
      a.draggable = false;
      overlay.appendChild(a);
      return a;
    });

    let holdTimer;
    let holdTriggered = false;
    let startX = 0;
    let startY = 0;

    function layout() {
      const rect = el.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const gap = 10;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const count = bubbles.length;

      if (!count) return;

      bubbles.forEach((b) => {
        b.style.maxWidth = `${Math.max(0, vw - gap * 2)}px`;
        b.style.left = "0px";
        b.style.top = "0px";
      });

      const maxW = Math.max(...bubbles.map((b) => b.offsetWidth));
      const maxH = Math.max(...bubbles.map((b) => b.offsetHeight));

      const radius = Math.max(
        0,
        Math.min(
          Math.max(rect.width, rect.height) / 2 + 32,
          vw * 0.4,
          cx - maxW / 2 - gap,
          vw - cx - maxW / 2 - gap,
          cy - maxH / 2 - gap,
        ),
      );

      bubbles.forEach((b, i) => {
        const w = b.offsetWidth;
        const h = b.offsetHeight;
        const angle =
          count === 1 ? -Math.PI / 2 : Math.PI + (Math.PI * i) / (count - 1);

        b.style.left = `${Math.max(
          w / 2 + gap,
          Math.min(vw - w / 2 - gap, cx + Math.cos(angle) * radius),
        )}px`;

        b.style.top = `${Math.max(
          h / 2 + gap,
          Math.min(vh - h / 2 - gap, cy + Math.sin(angle) * radius),
        )}px`;
      });
    }

    function open() {
      layout();
      el.classList.add("is-open");
      overlay.classList.add("is-open");
    }

    function close() {
      el.classList.remove("is-open");
      el.classList.remove("is-holding");
      overlay.classList.remove("is-open");
    }

    function toggle() {
      overlay.classList.contains("is-open") ? close() : open();
    }

    // Prevent native image dragging and long-press callouts.
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("dragstart", (e) => e.preventDefault());

    // Touch and pen: long-press opens the menu.
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;

      holdTriggered = false;
      startX = e.clientX;
      startY = e.clientY;
      clearTimeout(holdTimer);
      el.classList.add("is-holding");

      holdTimer = setTimeout(() => {
        triggerVibration([5]);
        holdTriggered = true;
        open();
      }, 350);
    });

    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") return;

      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) {
        clearTimeout(holdTimer);
      }
    });

    el.addEventListener("pointerup", () => {
      clearTimeout(holdTimer);
      if (!holdTriggered) el.classList.remove("is-holding");
    });
    el.addEventListener("pointercancel", () => {
      clearTimeout(holdTimer);
      if (!holdTriggered) el.classList.remove("is-holding");
    });

    // Click/tap toggles too; suppress the click generated by a long-press.
    // el.addEventListener("click", (e) => {
    //   if (holdTriggered) {
    //     e.preventDefault();
    //     e.stopPropagation();
    //     holdTriggered = false;
    //     return;
    //   }

    //   if (e.target.closest("a")) return;

    //   triggerVibration([5]);
    //   toggle();
    // });

    // Keep links interactive and close on outside click.
    document.addEventListener("click", (e) => {
      if (!el.contains(e.target) && !overlay.contains(e.target)) close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    window.addEventListener("resize", () => {
      if (overlay.classList.contains("is-open")) layout();
    });

    window.addEventListener(
      "scroll",
      () => {
        if (overlay.classList.contains("is-open")) layout();
      },
      true,
    );

    if ("ResizeObserver" in window) {
      new ResizeObserver(() => {
        if (overlay.classList.contains("is-open")) layout();
      }).observe(el);
    }
  });
})();

function playTears() {
  const svg = document.querySelector("#rainbowTears");
  const tears = svg.querySelectorAll(".tearLine");
  const highlights = svg.querySelectorAll(".tearHighlight");

  svg.classList.add("playing");

  tears.forEach((tear, i) => {
    tear.getAnimations().forEach((a) => a.cancel());

    // Hide the entire stroke before starting
    tear.style.strokeDasharray = "1";
    tear.style.strokeDashoffset = "1";

    const animation = tear.animate(
      [{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }],
      {
        duration: 1800,
        delay: i * 80,
        easing: "linear",
        fill: "forwards",
      },
    );

    animation.onfinish = () => {
      tear.style.strokeDashoffset = "0";
      animation.cancel();
    };
  });

  // Don't show highlights while the path is being drawn
  highlights.forEach((line) => {
    line.style.opacity = "0";
  });
}
