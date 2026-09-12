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

// // carousel data
// const emojis = [
//   { name: "shy", src: "/assets/images/shy.webp" },
//   { name: "wow", src: "/assets/images/wow.webp" },
//   { name: "egg", src: "/assets/images/egg.webp" },
//   { name: "what", src: "/assets/images/what.webp" },
//   { name: "omg", src: "/assets/images/omg.webp" },
// ];

// // Carousel
// function startCarousel(n = emojis.length) {
//   let i = 1;
//   const carousel = document.querySelector(".emoji-carousel");

//   const carouselInterval = setInterval(function () {
//     if (i == 1) {
//       carousel.classList.add("animate-carousel");
//     }
//     if (i == n) {
//       i = 0;
//     }
//     carousel.src = emojis[i].src;
//     i++;
//   }, 3000);
// }

let frogInterval;

// a. Preload Images
const police_car_img = document.querySelector("#animated-car").src;
preloadImage(police_car_img);

// b. Carousel Position Settings
const toh = window.innerHeight / 2;
const toph = toh - (0 * toh) / 100;
document.querySelector(".carousel").style.top = toph + "px";

// c. Frog Pic Change every x seconds
const frog = isMobile
  ? document.querySelector("#frog-pic")
  : document.querySelector("#d-frog-pic");

const frogImages = ["/assets/images/frog2.webp", "/assets/images/frog1.webp"];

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
        const shouldHide = scrolled > 0.83;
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

// // Like Animation
// function likeAnimation() {
//   const root = document.querySelector(":root");

//   // a. Set scale for mobile devices
//   if (window.innerWidth < 650) {
//     const hscale = (window.innerWidth / 460) * 1.28;
//     const tscale = (window.innerWidth / 460) * 1.15;
//     root.style.setProperty("--like-card-scale", hscale);
//     root.style.setProperty("--like-msg-scale", tscale);
//   }

//   // b. Initialize animation properties
//   root.style.setProperty("--like-btn-animation", "like_plus_one 2s 1");
//   root.style.setProperty("--like-card-zIndex", "500");

//   // c. Show message after delay
//   delay(2000).then(() => {
//     document.querySelector(":root").style.setProperty("--like-msg-appear", "1");
//   });

//   // d. Stop frog animation and replace with dead frog
//   clearInterval(frogInterval);
//   const deadFrogUrl =
//     "/assets/images/frog-dead.webp";
//   document.querySelector("#frog-pic").src = deadFrogUrl;
//   document.querySelector("#d-frog-pic").src = deadFrogUrl;
// }

let currentlyPlaying = 0,
  tvSwitchedOn = false,
  isVideoPlaying = false;

const videoURLS = [
  "5jmWhihqpG8?si=2FOHOr4Lyg8xyrzr",
  "nvYb2fepMko?si=VX0rqKw__En3__pU",
  "iChrTec5BsI?si=GHjUyo7V6XjiSxzF",
  "TZPtvqgbAHs?si=BdRteomzXNK6PaHq",
  "eRCSrBXMto0?rel=0",
];

// graph like loading bars (animation)
function tvLoading() {
  const animations = [
    { selector: ".bar1", className: "rec1" },
    { selector: ".bar2", className: "rec2" },
    { selector: ".bar3", className: "rec3" },
    { selector: ".d-bar1", className: "d-rec1" },
    { selector: ".d-bar2", className: "d-rec2" },
    { selector: ".d-bar3", className: "d-rec3" },
  ];
  const wait = isMobile ? 0 : 0;
  setTimeout(() => {
    animations.forEach(({ selector, className }) => {
      document.querySelectorAll(selector).forEach((el) => {
        el.classList.remove(className);
        el.offsetWidth;
        el.classList.add(className);
      });
    });
  }, wait);
}

// TV Watch
function watchVideo() {
  // if not first click on the button, just jump to togglePlayPause()
  if (tvSwitchedOn) {
    togglePlayPause();
    return;
  }

  // this is first click on this button, give tv switch on kind of effect
  tvSwitchedOn = true;
  const embed = isMobile ? ".tv-embed" : ".d-tv-embed";
  const embedImg = isMobile ? ".tv-embed img" : ".d-tv-embed img";
  const ytVideo = isMobile ? ".yt-video" : ".d-yt-video";
  const scanOverlay = isMobile ? ".scan-overlay" : ".d-scan-overlay";

  const watchBtn = isMobile ? "#watch" : "#d-watch";
  const changeBtn = isMobile ? "#change" : "#d-change";
  document.querySelector(watchBtn).innerHTML =
    `<svg xmlns="http://www.w3.org/2000/svg" class="play-btn" fill="#aebddf" width="800px" height="800px" style="width: 38%; height: auto; min-width: 20px; aspect-ratio: 1/1;" viewBox="0 0 56 56"><path d="M 13.0937 47.8398 C 14.0313 47.8398 14.8281 47.4648 15.7656 46.9258 L 43.0937 31.1289 C 45.0391 29.9805 45.7187 29.2305 45.7187 27.9883 C 45.7187 26.7461 45.0391 25.9961 43.0937 24.8711 L 15.7656 9.0508 C 14.8281 8.5118 14.0313 8.1602 13.0937 8.1602 C 11.3594 8.1602 10.2813 9.4727 10.2813 11.5118 L 10.2813 44.4649 C 10.2813 46.5039 11.3594 47.8398 13.0937 47.8398 Z"/></svg>`;
  // document.querySelector(watchBtn).innerHTML = "<p>Play</p>";

  // thumbnail with old tv scan line effect
  delay(0).then(() => {
    document.querySelector(embedImg).style.width = "100%";
  });
  document.querySelector(embed).style.background = "black";
  document.querySelector(scanOverlay).style.width = "100%";

  document.querySelector(ytVideo).style.display = "block";
  playAnimation(watchBtn, "bubbly-touch-btn");

  // Run graph like loading bars if it is not on mobile
  if (!isMobile) {
    tvLoading();
  }
  // setTimeout(togglePlayPause, 1500);
}

// play pause video

function togglePlayPause() {
  navigator.vibrate([5, 80, 5]);

  isVideoPlaying = !isVideoPlaying;

  const ytVideo = isMobile ? ".yt-video" : ".d-yt-video";
  const watchBtn = isMobile ? "#watch" : "#d-watch";
  const iframe = document.querySelector(ytVideo);

  const playIcon = `<svg xmlns="http://www.w3.org/2000/svg" class="play-btn" fill="#aebddf" width="800px" height="800px" style="width: 38%; height: auto; min-width: 20px; aspect-ratio: 1/1;" viewBox="0 0 56 56"><path d="M 13.0937 47.8398 C 14.0313 47.8398 14.8281 47.4648 15.7656 46.9258 L 43.0937 31.1289 C 45.0391 29.9805 45.7187 29.2305 45.7187 27.9883 C 45.7187 26.7461 45.0391 25.9961 43.0937 24.8711 L 15.7656 9.0508 C 14.8281 8.5118 14.0313 8.1602 13.0937 8.1602 C 11.3594 8.1602 10.2813 9.4727 10.2813 11.5118 L 10.2813 44.4649 C 10.2813 46.5039 11.3594 47.8398 13.0937 47.8398 Z"/></svg>`;
  const pauseIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="#aebddf" width="800px" height="800px" style="width: 35%; height: auto; min-width: 30px; aspect-ratio: 1/1;" viewBox="0 0 256 256" id="Flat">
  <path d="M216,48V208a16.01833,16.01833,0,0,1-16,16H164a16.01833,16.01833,0,0,1-16-16V48a16.01833,16.01833,0,0,1,16-16h36A16.01833,16.01833,0,0,1,216,48ZM92,32H56A16.01833,16.01833,0,0,0,40,48V208a16.01833,16.01833,0,0,0,16,16H92a16.01833,16.01833,0,0,0,16-16V48A16.01833,16.01833,0,0,0,92,32Z"/>
</svg>`;
  const icon = isVideoPlaying ? pauseIcon : playIcon;

  const firstVideo = iframe.src === "" && currentlyPlaying == 0;
  const commandName = isVideoPlaying ? "playVideo" : "pauseVideo";

  // autoplay 1st video as we showed its thumbnail with tv scan line animation
  if (firstVideo) {
    iframe.src = iframe.getAttribute("data-src");
    firstvideo(iframe);
    playAnimation(watchBtn, "bubbly-touch-btn");
    return;
  }

  // update button's text
  document.querySelector(watchBtn).innerHTML = icon;

  playAnimation(watchBtn, "bubbly-touch-btn");

  // play / pause video
  iframe.contentWindow.postMessage(
    JSON.stringify({ event: "command", func: commandName, args: [] }),
    "*",
  );
}

// When user clicks 'Play' under Tv section in Home Page, Autoplay the video without showing thumbnail
function firstvideo(iframe) {
  const watchBtn = isMobile ? "#watch" : "#d-watch";

  // iframe may take time to load till then keep loading svg
  document.querySelector(watchBtn).innerHTML =
    `<svg width="35" height="35" fill="#aebddf" style="width: 35%; height: auto; min-width: 30px; aspect-ratio: 1/1;" data-old="aebddf" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><style>.spinner_P7sC{transform-origin:center;animation:spinner_svv2 .75s infinite linear}
      @keyframes spinner_svv2{100%{transform:rotate(360deg)}}</style>
      <path d="M10.14,1.16a11,11,0,0,0-9,8.92A1.59,1.59,0,0,0,2.46,12,1.52,1.52,0,0,0,4.11,10.7a8,8,0,0,1,6.66-6.61A1.42,1.42,0,0,0,12,2.69h0A1.57,1.57,0,0,0,10.14,1.16Z" class="spinner_P7sC"/> 
    </svg>`;

  // On iframe load
  iframe.onload = () => {
    // RACE CONDITION FIX: Check if user toggled to pause while the spinner was loading
    if (!isVideoPlaying) {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
        "*",
      );
      document.querySelector(watchBtn).innerHTML =
        `<svg xmlns="http://www.w3.org/2000/svg" class="play-btn" fill="#aebddf" width="800px" height="800px" style="width: 38%; height: auto; min-width: 20px; aspect-ratio: 1/1;" viewBox="0 0 56 56"><path d="M 13.0937 47.8398 C 14.0313 47.8398 14.8281 47.4648 15.7656 46.9258 L 43.0937 31.1289 C 45.0391 29.9805 45.7187 29.2305 45.7187 27.9883 C 45.7187 26.7461 45.0391 25.9961 43.0937 24.8711 L 15.7656 9.0508 C 14.8281 8.5118 14.0313 8.1602 13.0937 8.1602 C 11.3594 8.1602 10.2813 9.4727 10.2813 11.5118 L 10.2813 44.4649 C 10.2813 46.5039 11.3594 47.8398 13.0937 47.8398 Z"/></svg>`;
      return;
    }

    // Otherwise, play normally as intended
    const command = "playVideo";
    iframe.contentWindow.postMessage(
      JSON.stringify({ event: "command", func: command, args: [] }),
      "*",
    );
    // Iframe has loaded so stop showing loading svg
    document.querySelector(watchBtn).innerHTML =
      `<svg xmlns="http://www.w3.org/2000/svg" fill="#aebddf" width="800px" height="800px" style="width: 35%; height: auto; min-width: 30px; aspect-ratio: 1/1;" viewBox="0 0 256 256" id="Flat"><path d="M216,48V208a16.01833,16.01833,0,0,1-16,16H164a16.01833,16.01833,0,0,1-16-16V48a16.01833,16.01833,0,0,1,16-16h36A16.01833,16.01833,0,0,1,216,48ZM92,32H56A16.01833,16.01833,0,0,0,40,48V208a16.01833,16.01833,0,0,0,16,16H92a16.01833,16.01833,0,0,0,16-16V48A16.01833,16.01833,0,0,0,92,32Z"/></svg>`;
  };
}

// Change video
function changeVideo() {
  isVideoPlaying = false;
  // Run graph like loading bars if it is not on mobile
  if (!isMobile) {
    tvLoading();
  }

  const url = `https://www.youtube-nocookie.com/embed/${videoURLS[currentlyPlaying]}&rel=0&enablejsapi=1`;

  const watchBtn = isMobile ? "#watch" : "#d-watch";
  const changeBtn = isMobile ? "#change" : "#d-change";
  const iframeClass = isMobile ? "yt-video" : "d-yt-video";
  const embed = isMobile ? ".tv-embed" : ".d-tv-embed";
  const playIcon = `<svg xmlns="http://www.w3.org/2000/svg" class="play-btn" fill="#aebddf" width="800px" height="800px" style="width: 38%; height: auto; min-width: 20px; aspect-ratio: 1/1;" viewBox="0 0 56 56"><path d="M 13.0937 47.8398 C 14.0313 47.8398 14.8281 47.4648 15.7656 46.9258 L 43.0937 31.1289 C 45.0391 29.9805 45.7187 29.2305 45.7187 27.9883 C 45.7187 26.7461 45.0391 25.9961 43.0937 24.8711 L 15.7656 9.0508 C 14.8281 8.5118 14.0313 8.1602 13.0937 8.1602 C 11.3594 8.1602 10.2813 9.4727 10.2813 11.5118 L 10.2813 44.4649 C 10.2813 46.5039 11.3594 47.8398 13.0937 47.8398 Z"/></svg>`;
  const pauseIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="#aebddf" width="800px" height="800px" style="width: 35%; height: auto; min-width: 30px; aspect-ratio: 1/1;" viewBox="0 0 256 256" id="Flat">
  <path d="M216,48V208a16.01833,16.01833,0,0,1-16,16H164a16.01833,16.01833,0,0,1-16-16V48a16.01833,16.01833,0,0,1,16-16h36A16.01833,16.01833,0,0,1,216,48ZM92,32H56A16.01833,16.01833,0,0,0,40,48V208a16.01833,16.01833,0,0,0,16,16H92a16.01833,16.01833,0,0,0,16-16V48A16.01833,16.01833,0,0,0,92,32Z"/>
</svg>`;

  navigator.vibrate([5, 80, 5]);
  playAnimation(changeBtn, "bubbly-touch-btn");

  // If user tapped play quickly while changing, show loading spinner; otherwise show play icon
  if (isVideoPlaying) {
    document.querySelector(watchBtn).innerHTML = `
      <svg width="35" height="35" fill="#aebddf" style="width: 35%; height: auto; min-width: 30px; aspect-ratio: 1/1;" data-old="aebddf" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><style>.spinner_P7sC{transform-origin:center;animation:spinner_svv2 .75s infinite linear}
        @keyframes spinner_svv2{100%{transform:rotate(360deg)}}</style>
        <path d="M10.14,1.16a11,11,0,0,0-9,8.92A1.59,1.59,0,0,0,2.46,12,1.52,1.52,0,0,0,4.11,10.7a8,8,0,0,1,6.66-6.61A1.42,1.42,0,0,0,12,2.69h0A1.57,1.57,0,0,0,10.14,1.16Z" class="spinner_P7sC"/> 
      </svg>`;
  } else {
    document.querySelector(watchBtn).innerHTML = playIcon;
  }

  // Set new video iframe
  document.querySelector(embed).innerHTML =
    `<iframe class="${iframeClass}" src="${url}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture;"></iframe>`;

  const newIframe = document.querySelector(embed + " iframe");

  // Handle load state and sync with user's intent (play or pause)
  newIframe.onload = () => {
    if (!isVideoPlaying) {
      newIframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
        "*",
      );
      document.querySelector(watchBtn).innerHTML = playIcon;
      return;
    }

    newIframe.contentWindow.postMessage(
      JSON.stringify({ event: "command", func: "playVideo", args: [] }),
      "*",
    );
    document.querySelector(watchBtn).innerHTML = pauseIcon;
  };

  currentlyPlaying = (currentlyPlaying + 1) % videoURLS.length;
}

// More button
let moreSectionOpen = false;

function moreSection() {
  const moreBtn = document.querySelector("#more-section-btn");
  const hiddenSection = document.querySelector(".more-section.collapsible");

  moreSectionOpen = !moreSectionOpen;

  // Toggle Visibility
  // navigator.vibrate(15);
  moreBtn.querySelector("p").innerHTML = moreSectionOpen ? "Less" : "More";
  hiddenSection.style.maxHeight = moreSectionOpen ? "" : "0px";
  hiddenSection.style.overflow = moreSectionOpen ? "" : "hidden";

  window.location.href = "#frog-text-section";

  if (moreSectionOpen) {
    // Swap in the GIF if not already loaded
    const doomScrollGif = document.querySelector(".doom-scroll-gif");
    if (doomScrollGif.getAttribute("data-gif") === "loading") {
      doomScrollGif.src = "/assets/images/doom-scroll.webp";
      doomScrollGif.setAttribute("data-gif", "loaded");
    }
  }
}

// Comic Thumbnail Click (animation)
function comicClick(element) {
  navigateAfter(element.href, 1000);
  navigator.vibrate(5);

  const thumbnail = element.querySelector("img");
  playAnimation(thumbnail, "soft-touch-btn");
}

// easter egg thanos hand
function bringThanosHandToView() {
  const jtxt = isMobile ? "#journey-text" : "#d-journey-text";
  const textEle = document.querySelector(jtxt);

  const res = isMobile ? "#unscrambler" : "#d-unscrambler";
  const resultDiv = document.querySelector(res);

  const tapCounter = isMobile ? "#tap-count" : "#d-tap-count";
  const tapCount = document.querySelector(tapCounter);

  loadScript(
    "https://cdnjs.cloudflare.com/ajax/libs/dom-to-image/2.6.0/dom-to-image.min.js",
  );

  resultDiv.innerHTML =
    '<div id="thanos-snap-btn"style="width: 100%; display: flex; align-items: center; cursor: pointer; justify-content: center; margin: 10% 0 -6% 0;"><div  onclick="thanosSnap()" class="levitate thanos-hand"></div></div>';

  textEle.innerHTML = "Snap the hand and kill half the website.";
  tapCount.style.display = "none";
  resultDiv.style.display = "flex";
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
    //     "/assets/images/frog-dead.webp";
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
        el.src = "/assets/music/kgf-theme.mp3";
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

    frogImgs.forEach((img) => {
      img.classList.add("frog-die");
    });
    textSections.forEach((txt) => (txt.innerHTML = "Oh no... you killed him."));

    setTimeout(() => {
      frogImgs.forEach((img) => {
        img.classList.remove("frog-die");
        img.classList.add("fade-in");
        img.style.filter = "contrast(1) saturate(0) opacity(0.7)";
        clearInterval(frogInterval);
        img.src = "/assets/images/frog-dead.webp";
      });
      textSections.forEach((txt) => {
        // txt.innerHTML = "Thank you for liking the site!";
        // txt.innerHTML = "Wait... He's back?";
        txt.classList.add("fade-in");
      });
      isFrogAnimating = false;
    }, 3000);
  } else {
    playAnimation(frogClass, "soft-touch-btn");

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

  const thanosSnapAudio = new Audio("/assets/music/sfx/thanos-snap-sound.mp3");
  thanosSnapAudio.play();

  thanosHandEle.classList.add("animate-thanos-hand");
  navigator.vibrate([15, 150, 10, 10, 15, 40, 10]);
  delay(2000).then(() => {
    vanishAfterSnap();
  });

  thanosHandEle.style.pointerEvents = "none";
}

function clamp(m, a, b) {
  return Math.max(a, Math.min(b, m));
}
function vanishAfterSnap() {
  const thanosDustAudio = new Audio("/assets/music/sfx/thanos-dust-2.mp3");
  thanosDustAudio.play();

  let datums, width, height, ctx, idata;
  const number = 32;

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
          src="https://res.cloudinary.com/dzss5ged8/image/upload/c4_klzsa9.png"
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

comicPick();

