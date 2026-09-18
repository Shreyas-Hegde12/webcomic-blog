/* -------------------------------------------------------------------------- */
/* Constants & Configuration                                                  */
/* -------------------------------------------------------------------------- */

const FEATURED_COMICS = [
  { url: "/comics/shooting-stars", image: "022-shooting-stars.webp" },
  { url: "/comics/puppy-tale", image: "021-puppy-tale.webp" },
];

const FROG_IMAGES = ["/media/images/frog2.webp", "/media/images/frog1.webp"];

const VIDEO_IDS = [
  "5jmWhihqpG8?si=2FOHOr4Lyg8xyrzr",
  "nvYb2fepMko?si=VX0rqKw__En3__pU",
  "iChrTec5BsI?si=GHjUyo7V6XjiSxzF",
  "TZPtvqgbAHs?si=BdRteomzXNK6PaHq",
  "eRCSrBXMto0?rel=0",
];

const COFFEE_MENU_HIDE_THRESHOLD = 0.83;

const ICONS = {
  PLAY: `
    <svg xmlns="http://www.w3.org/2000/svg" class="play-button" fill="#aebddf" width="800px" height="800px" style="width: 38%; height: auto; min-width: 20px; aspect-ratio: 1/1;" viewBox="0 0 56 56">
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
    }
  });
}

function handleComicClick(element) {
  navigateTo(element.href, 1000);
  const image = element.querySelector("img");
  if (image) {
    playAnimation(image, "animate-soft-touch");
  }
}


// ---------------------------------------------------------
// Open-Close Coffee Cup Menu for big screens
// ---------------------------------------------------------

let spillMenuOpen = false;

const spillReveal = createLiquidReveal({
  element: ".spill-menu",
  originX: 90,
  originY: 90,

  speed: 2,
});

function spillMenu() {
  if (!spillReveal) return;

  spillMenuOpen = !spillMenuOpen;

  if (spillMenuOpen) {
    spillReveal.open();
  } else {
    spillReveal.close();
  }

  playAnimation(".coffee-cup-menu", "animate-soft-touch");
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
  }, 1000);
}

const EASTER_EGG_ACTIONS = {
  1: () => {
    const textEl = document.querySelector(".easter-text");
    if (textEl) textEl.textContent = "Welcome to the easter egg. Keep tapping.";
  },
  2: () => {
    const textEl = document.querySelector(".easter-text");
    if (textEl) textEl.textContent = "Frog died when you tapped it.";
  },
  3: () => {
    const textEl = document.querySelector(".easter-text");
    if (textEl) textEl.textContent = "Welcome to our killers gang.";

    const player = document.querySelector(".easter__music");
    if (player) {
      player.src = "/media/music/kgf-theme.mp3";
      player.pause();
      player.style.display = "flex";
    }
  },
  4: () => {
    const player = document.querySelector(".easter__music");
    if (player) {
      player.style.display = "none";
      player.pause();
      player.currentTime = 0;
    }

    loadScript(window.thanosScript)
      .then(() => {
        bringThanosHandToView();
      })
      .catch(console.error);
  },
};

function handleFrogClick() {
  if (state.isFrogAnimating) return;

  const frogBtn = document.querySelector(".frog-like-button");
  const frogImg = document.querySelector(".frog-pic");
  const frogText = document.querySelector(".frog-text");

  if (state.frogTapCount === 0) {
    state.isFrogAnimating = true;
    triggerVibration([10, 80, 15, 100, 10]);

    if (frogImg) frogImg.classList.add("frog-die");
    if (frogText) frogText.innerText = "Oh no.. you killed him.";

    setTimeout(() => {
      clearInterval(state.frogIntervalId);

      if (frogImg) {
        frogImg.classList.remove("frog-die");
        frogImg.classList.add("animate-fade-in");
        frogImg.style.filter = "contrast(1) saturate(0) opacity(0.7)";
      }

      if (frogText) {
        frogText.classList.add("animate-fade-in");
        frogText.innerText = "He's back?";
      }

      state.isFrogAnimating = false;
    }, 3000);
  } else {
    if (frogBtn) playAnimation(frogBtn, "animate-soft-touch");

    const easterContainer = document.querySelector(".easter");
    if (easterContainer) easterContainer.style.display = "flex";

    if (state.frogTapCount === 1 && frogText) {
      frogText.style.display = "none";
    }

    if (state.frogTapCount === 4) {
      state.isFrogAnimating = true;
    }

    EASTER_EGG_ACTIONS[state.frogTapCount]?.();
  }

  if (state.frogTapCount < 4) {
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

    const coffeeMenu = document.querySelector(".coffee-cup-menu");
    if (coffeeMenu) {
      const shouldHide = scrollProgress > COFFEE_MENU_HIDE_THRESHOLD;
      coffeeMenu.style.opacity = shouldHide ? "0" : "1";
      coffeeMenu.style.pointerEvents = shouldHide ? "none" : "auto";
    }
  });
}

function initializeHoverBoxes() {
  if(window.isMobile) return;
  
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
      const offsetY = Math.max(Math.min(event.clientY - boxRect.top, 90), 10);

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

function triggerTvScanlineAnimation() {
  const bars = [
    [".bar1", "animate-bar-one"],
    [".bar2", "animate-bar-two"],
    [".bar3", "animate-bar-three"],
  ];

  setTimeout(() => {
    bars.forEach(([selector, className]) => {
      document.querySelectorAll(selector).forEach((el) => {
        el.classList.remove(className);
        void el.offsetWidth; // Force reflow
        el.classList.add(className);
      });
    });
  }, 0);
}

function postIframeCommand(iframe, command) {
  iframe?.contentWindow?.postMessage(
    JSON.stringify({ event: "command", func: command, args: [] }),
    "*",
  );
}

function watchVideo() {
  if (state.isTvSwitchedOn) {
    togglePlayPause();
    return;
  }

  state.isTvSwitchedOn = true;

  const embed = document.querySelector(".tv-embed");
  const embedImg = document.querySelector(".tv-embed img");
  const ytVideo = document.querySelector(".yt-video");
  const scanOverlay = document.querySelector(".scan-overlay");
  const watchButton = document.querySelector(".watch");

  if (!embed || !embedImg || !ytVideo || !scanOverlay || !watchButton) return;

  watchButton.innerHTML = ICONS.PLAY;

  sleep(100).then(() => {
    embedImg.style.width = "100%";
    // embedImg.classList.add("animate-fade-in");
  });

  // embed.style.background = "black";

  scanOverlay.style.width = "100%";
  ytVideo.style.display = "block";

  playAnimation(watchButton, "animate-bubbly-touch");
  triggerTvScanlineAnimation();

  // sleep(1000).then(togglePlayPause);
}

function togglePlayPause() {
  triggerVibration(10);
  state.isVideoPlaying = !state.isVideoPlaying;

  const ytVideo = document.querySelector(".yt-video");
  const watchButton = document.querySelector(".watch");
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
  const watchButton = document.querySelector(".watch");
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
  triggerTvScanlineAnimation();

  const videoUrl = `https://www.youtube-nocookie.com/embed/${VIDEO_IDS[state.activeVideoIndex]}&rel=0&enablejsapi=1`;
  const watchButton = document.querySelector(".watch");
  const changeButton = document.querySelector(".change");
  const embed = document.querySelector(".tv-embed");

  if (!watchButton || !changeButton || !embed) return;

  triggerVibration([10, 100, 10]);
  playAnimation(changeButton, "animate-bubbly-touch");
  watchButton.innerHTML = ICONS.PLAY;

  embed.innerHTML = `
    <iframe
      class="yt-video"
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
  const videoThumbnail = document.querySelector(".tv-embed img");
  const videoChangeElement = document.querySelector(".change");

  if (!videoThumbnail || !videoChangeElement) return;

  preloadImage(videoThumbnail.src);

  const videoObserver = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;

    watchVideo();
    observer.disconnect();
  });

  videoObserver.observe(videoChangeElement);

}

/* -------------------------------------------------------------------------- */
/* Collapsible Section                                                         */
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
/* Utilities & Helper Stubs                                                   */
/* -------------------------------------------------------------------------- */

function triggerVibration(pattern) {
  if ("vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

/* -------------------------------------------------------------------------- */
/* Event Listeners Initialization                                             */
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
  document.querySelector(".tv-controls")?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.classList.contains("watch")) watchVideo();
    if (button.classList.contains("change")) changeVideo();
  });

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

  // Coffee Menu
  document
    .querySelector(".coffee-cup-menu")
    ?.addEventListener("click", spillMenu);
}

function initializeApp() {
  initializeFeaturedComics();
  startFrogImageCycle();

  const animatedCar = document.querySelector(".animated-car");
  if (animatedCar) {
    preloadImage(animatedCar.src);
  }

  initializeVideoLazyLoad();
  bindGlobalEvents();
}

// Bootstrap Application
initializeApp();
