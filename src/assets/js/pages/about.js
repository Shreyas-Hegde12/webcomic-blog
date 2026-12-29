import { PhotonTransition } from "../utils/photon-transition.js";
import { navigateTo } from "../utils/helpers.js";

/* =======================================================
   DOM CACHE & INITIALIZATION
   ======================================================= */

const gallery = document.querySelector("#gallery");
const touchArea = gallery; // document.querySelector(".touch-area"); // gallery;
const dynamicText = document.querySelector("#dynamic-text");
const stickersContainer = document.querySelector("#stickers-container");
const ropeContainer = document.querySelector(".rope-animation-container");
const memoryPondSvg = document.querySelector(".memory-pond-svg");
const magicPondArea = document.querySelector(".magic-pond-area");

const collectorButton = document.getElementById("throw-button");
const collectorCanvas = document.getElementById("throw-canvas");
const aboutMeButton = document.querySelector(".about-me-hit");

/* =======================================================
   SAFETY & ELEMENT VALIDATION
   ======================================================= */

const requiredGalleryElements = { gallery, dynamicText, stickersContainer };
const missingGalleryElements = Object.entries(requiredGalleryElements)
  .filter(([, element]) => !element)
  .map(([name]) => name);

if (missingGalleryElements.length > 0) {
  console.warn(
    "Portfolio initialization: missing required gallery elements:",
    missingGalleryElements,
  );
}

/* =======================================================
   SMALL SHARED HELPERS
   ======================================================= */

// matchMedia().matches is cached by the browser and never forces layout,
// unlike repeatedly reading window.innerWidth.
const mobileQuery = window.matchMedia("(max-width: 768px)");
const isMobile = () => mobileQuery.matches;

const idle = (fn, timeout = 1500) =>
  "requestIdleCallback" in window
    ? requestIdleCallback(fn, { timeout })
    : setTimeout(fn, 200);

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const easeOut = (v) => 1 - Math.pow(1 - v, 3);
const easeInOut = (v) =>
  v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;

// One Image per URL for the whole session: no duplicate network/decode work
// when the user cycles back to a state. Holding the reference also keeps the
// decoded bitmap alive.
const imageCache = new Map();
function loadImage(url, priority) {
  let img = imageCache.get(url);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    if (priority) img.fetchPriority = priority;
    img.src = url;
    imageCache.set(url, img);
  }
  return img;
}

/* =======================================================
   STATE DATA
   ======================================================= */

const states = [
  {
    text: " Hi, I am Shreyas / And I scribble", // I play cosmic guitar , I can't draw
    stickers: [
      {
        src: "/media/images/star.svg",
        top: "62%" /* 45% */,
        left: "7%",
        size: "clamp(45px, 4vw, 65px)",
        animation: "float",
        filter: "squigglevision",
        hide: ["mobile"],
      },
      // {
      //   src: "/media/images/pixel-heart.svg",
      //   top: "50%",
      //   left: "15%",
      //   size: "90px",
      //   animation: "spring",
      //   filter: "squigglevision",
      //   hide: ["mobile", "tablet", "desktop"],
      // },
      {
        src: "/media/images/pencil.svg",
        top: "14%" /* 10% */,
        left: "80%",
        size: "clamp(70px, 7vw, 95px)",
        animation: "spring",
        filter: "squigglevision",
        hide: ["mobile"],
      },
    ],
  },
  {
    text: "I ❤️ Cartoons",
    stickers: [
      {
        src: "/media/images/stickers/tom-face.webp",
        top: "7%" /* 4% */,
        left: "5%",
        size: "clamp(75px, 5.5vw, 90px)",
        animation: "float",
        audio: "/media/music/sfx/tom-gulp.mp3",
      },
      {
        src: "/media/images/stickers/jerry-popcorn.webp",
        top: "24%" /* 15% */,
        left: "18%",
        size: "clamp(70px, 7vw, 120px)",
        animation: "hover",
        audio: "/media/music/sfx/popcorn-sfx.mp3",
        hide: ["tablet"],
      },
      {
        src: "/media/images/stickers/smiling-jerry-book.webp",
        top: "69%" /* 40% */,
        left: "8%",
        size: "clamp(70px, 6vw, 85px)",
        animation: "spring",
        audio: "/media/music/sfx/tom-ahaaa.mp3",
      },
      {
        src: "/media/images/stickers/surprised-jerry.webp",
        top: "32%" /* 20% */,
        left: "85%",
        size: "clamp(85px, 7vw, 95px)",
        animation: "spin",
        audio: "/media/music/sfx/tom-jerry-theme.mp3",
        hide: ["mobile"],
      },
    ],
    collectorBox: [
      { name: "Shinchan", url: "/media/images/stickers/shinchan-1.webp" },
      { name: "Shinchan", url: "/media/images/stickers/shinchan-2.webp" },
      // { name: "Shinchan", url: "/media/images/stickers/shinchan-3.webp" },
      // { name: "Courage", url: "/media/images/stickers/courage-dog-1.webp" },
      { name: "Courage", url: "/media/images/stickers/courage-dog-2.webp" },
      // { name: "Courage", url: "/media/images/stickers/courage-dog-3.webp" },
      { name: "We Bare Bears", url: "/media/images/stickers/webarebears.webp" },
    ],
  },
  {
    text: "My All Time Favs",
    stickers: [
      {
        src: "/media/images/harry-potter-poster.webp",
        top: "5%" /* 5% */,
        left: "3%",
        size: "clamp(100px, 10vw, 145px)",
        animation: "float",
        audio: "/media/music/harry-potter-theme.mp3",
      },
      {
        src: "/media/images/dune-poster.webp",
        top: "16%" /* 10% */,
        left: "18%",
        size: "clamp(100px, 10vw, 145px)",
        animation: "hover",
        audio: "/media/music/dune-theme.mp3",
        hide: ["tablet"],
      },
      {
        src: "/media/images/sherlock-poster.webp",
        top: "70%" /* 40% */,
        left: "8%",
        size: "clamp(100px, 11vw, 135px)",
        animation: "hover",
        audio: "/media/music/sherlock-theme.mp3",
        minViewport: 768,
      },
      {
        src: "/media/images/interstellar-poster.webp",
        top: "14%" /* 7% */,
        left: "82%",
        size: "min(9vw, 125px)",
        animation: "spring",
        audio: "/media/music/interstellar-theme.mp3",
      },
    ],
    collectorBox: [
      { name: "Snape", url: "/media/images/stickers/snape.webp" },
      { name: "Pavitr", url: "/media/images/stickers/pavitr.webp" },
      {
        name: "Paul Atreides",
        url: "/media/images/stickers/paul-dune-cat.webp",
      },
      { name: "Fremen Dune", url: "/media/images/stickers/fremen-dune.webp" },
    ],
  },
];

let currentStateIndex = 0;
let isTransitionLocked = false;

/* =======================================================
   ASSET PREFETCH (idle time, low priority)
   Removes the "first visit to a state" hitch for stickers and collector art.
   ======================================================= */

function prefetchStateAssets() {
  idle(() => {
    const mobile = isMobile();
    for (const state of states) {
      state.stickers?.forEach((s) => {
        if (mobile && s.hide?.includes("mobile")) return;
        loadImage(s.src, "low");
      });
      state.collectorBox?.forEach((item) => loadImage(item.url, "low"));
    }
  }, 3000);
}

/* =======================================================
   AUDIO UNLOCK & TRACKING
   (The old AudioContext was never used for playback, so it only cost memory.
   Any user gesture satisfies the autoplay policy for <audio> elements.)
   ======================================================= */

let audioUnlocked = false;
const stickerAudioCache = new Map(); // url -> HTMLAudioElement
const wrapperAudio = new WeakMap(); // sticker wrapper -> HTMLAudioElement

function unlockAudio() {
  audioUnlocked = true;
  document.removeEventListener("pointerdown", unlockAudio);
  document.removeEventListener("keydown", unlockAudio);
}
document.addEventListener("pointerdown", unlockAudio, { passive: true });
document.addEventListener("keydown", unlockAudio, { passive: true });

function stopAudio(audio) {
  if (!audio) return;
  try {
    audio.pause();
    audio.currentTime = 0;
  } catch {
    // Ignore abort errors
  }
}

function stopAllStickerAudio() {
  stickerAudioCache.forEach(stopAudio);
}

function playAudio(audio) {
  if (!audio || !audioUnlocked) return;
  audio.currentTime = 0;
  audio.play().catch((error) => {
    if (error?.name !== "AbortError") {
      console.warn("Sticker audio playback failed:", error?.message || error);
    }
  });
}

function bindStickerAudio(wrapper, audioUrl) {
  let audio = stickerAudioCache.get(audioUrl);
  if (!audio) {
    audio = new Audio(audioUrl);
    audio.preload = "auto";
    stickerAudioCache.set(audioUrl, audio);
  }
  wrapperAudio.set(wrapper, audio);
}

// Event delegation: 3 listeners on the container instead of 5 per sticker,
// re-created on every render. pointerenter/leave don't bubble, so use capture.
if (stickersContainer) {
  const wrapperOf = (target) => target.closest?.(".sticker-wrapper") ?? null;

  // Track the sticker whose audio is currently playing.
  let activeStickerAudio = null;

  function playStickerAudio(audio) {
    if (!audio) return;

    // Tapping elsewhere stops the previous sound.
    if (activeStickerAudio && activeStickerAudio !== audio) {
      stopAudio(activeStickerAudio);
    }

    activeStickerAudio = audio;
    playAudio(audio);

    // Clear the active reference when playback naturally ends.
    audio.addEventListener(
      "ended",
      () => {
        if (activeStickerAudio === audio) {
          activeStickerAudio = null;
        }
      },
      { once: true },
    );
  }

  function stopActiveStickerAudio() {
    if (!activeStickerAudio) return;

    stopAudio(activeStickerAudio);
    activeStickerAudio = null;
  }

  // Desktop: preserve the existing hover-to-play behavior.
  stickersContainer.addEventListener(
    "pointerenter",
    (e) => {
      if (e.pointerType !== "mouse") return;
      if (!e.target.classList?.contains("sticker-wrapper")) return;

      playStickerAudio(wrapperAudio.get(e.target));
    },
    { capture: true, passive: true },
  );

  stickersContainer.addEventListener(
    "pointerleave",
    (e) => {
      // Only stop audio when a desktop mouse leaves the sticker.
      // On mobile, audio should continue after the finger is lifted.
      if (e.pointerType !== "mouse") return;

      if (!e.target.classList?.contains("sticker-wrapper")) return;

      const audio = wrapperAudio.get(e.target);

      // Only stop the sound belonging to this sticker.
      if (activeStickerAudio === audio) {
        stopActiveStickerAudio();
      }
    },
    { capture: true, passive: true },
  );

  // Mobile: tap starts playback; releasing your finger doesn't stop it.
  stickersContainer.addEventListener(
    "pointerdown",
    (e) => {
      const wrapper = wrapperOf(e.target);
      if (!wrapper) {
        if (e.pointerType === "touch") stopActiveStickerAudio();
        return;
      }

      const audio = wrapperAudio.get(wrapper);

      if (e.pointerType === "touch") {
        if (audio) {
          playStickerAudio(audio);
        } else {
          stopActiveStickerAudio();
        }
        return;
      }

      // Preserve desktop click/press behavior.
      if (e.pointerType !== "mouse" && audio) {
        playStickerAudio(audio);
      } else if (e.pointerType === "mouse" && audio) {
        playStickerAudio(audio);
      }
    },
    { passive: true },
  );

  // A tap outside the sticker container stops mobile playback.
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType !== "touch") return;
      if (stickersContainer.contains(e.target)) return;

      stopActiveStickerAudio();
    },
    { passive: true },
  );
}

/* =======================================================
   STYLE COLOR CACHE
   ======================================================= */

const themeColors = {
  collectorDark: "#000",
  collectorLight: "#fff",
  textPrimary: "#000",
};

function updateCachedThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  themeColors.collectorDark =
    styles.getPropertyValue("--color-collector-dark").trim() || "#000";
  themeColors.collectorLight =
    styles.getPropertyValue("--color-collector-light").trim() || "#fff";
  themeColors.textPrimary =
    styles.getPropertyValue("--color-text-primary").trim() || "#000";
}

updateCachedThemeColors();

/* =======================================================
   TEXT — SLING LETTERS
   ======================================================= */

function renderSlingText(text, animate = true) {
  if (!dynamicText) return;

  const fragment = document.createDocumentFragment();
  const letters = [];
  let index = 0;

  for (const character of String(text ?? "")) {
    if (character === "/") {
      fragment.appendChild(document.createElement("br"));
      index++;
      continue;
    }

    const span = document.createElement("span");
    span.className = "sling-letter";
    span.textContent = character === " " ? "\u00A0" : character;

    if (!animate) {
      span.style.transition = "none";
    } else {
      span.style.transitionDelay = `${(index * 0.03).toFixed(3)}s`;
    }

    letters.push(span);
    fragment.appendChild(span);
    index++;
  }

  dynamicText.replaceChildren(fragment);

  if (!animate) {
    letters.forEach((span) => span.classList.add("visible"));
    void dynamicText.offsetWidth; // ONE forced reflow instead of one per letter
    letters.forEach((span) => (span.style.transition = ""));
    return;
  }

  requestAnimationFrame(() => {
    letters.forEach((span) => span.classList.add("visible"));
  });
}

/* =======================================================
   STICKER RENDERING
   ======================================================= */

function renderStickers(stickersData, animate = true) {
  if (!stickersContainer) return;

  stopAllStickerAudio();
  stickersContainer.replaceChildren(); // instantly wipe old stickers

  if (!Array.isArray(stickersData) || stickersData.length === 0) return;

  const mobile = isMobile();
  const viewportWidth = window.innerWidth;
  const fragment = document.createDocumentFragment();
  const wrappers = [];

  stickersData.forEach((data, index) => {
    if (!data || typeof data.src !== "string") return;
    if (data.minViewport && viewportWidth < data.minViewport) return;

    const wrapper = document.createElement("div");
    wrapper.className = "sticker-wrapper";

    if (!mobile) {
      if (data.top != null) wrapper.style.top = data.top;
      if (data.left != null) wrapper.style.left = data.left;
      wrapper.style.width = data.size || "80px";
      wrapper.style.height = data.size || "80px";
    } else {
      wrapper.classList.add("flex-row");
    }

    if (Array.isArray(data.hide)) {
      data.hide.forEach((device) => {
        if (
          device === "mobile" ||
          device === "tablet" ||
          device === "desktop"
        ) {
          wrapper.setAttribute(`data-hide-${device}`, "");
        }
      });
    }

    if (data.filter) {
      wrapper.style.filter = `url(#${data.filter})`;
    }

    if (!animate) {
      wrapper.style.transition = "none";
    } else {
      wrapper.style.transitionDelay = `${(index * 0.1).toFixed(3)}s`;
    }

    const content = document.createElement("div");
    content.className = "sticker-content";

    if (data.src.toLowerCase().endsWith(".svg")) {
      content.classList.add("svg");
      const url = `url("${data.src}")`;
      content.style.maskImage = url;
      content.style.maskPosition = "center";
      content.style.maskSize = "contain";
      content.style.maskRepeat = "no-repeat";
      content.style.webkitMaskImage = url;
      content.style.webkitMaskPosition = "center";
      content.style.webkitMaskSize = "contain";
      content.style.webkitMaskRepeat = "no-repeat";
    } else {
      content.style.backgroundImage = `url("${data.src}")`;
    }

    if (data.animation) {
      content.classList.add(`anim-${data.animation}`);
    }

    wrapper.appendChild(content);
    fragment.appendChild(wrapper);
    wrappers.push(wrapper);

    if (data.audio) bindStickerAudio(wrapper, data.audio);
  });

  stickersContainer.appendChild(fragment);

  if (!animate) {
    wrappers.forEach((w) => w.classList.add("visible"));
    void stickersContainer.offsetWidth; // single reflow
    wrappers.forEach((w) => (w.style.transition = ""));
  } else {
    requestAnimationFrame(() => {
      wrappers.forEach((w) => w.classList.add("visible"));
    });
  }
}

/* =======================================================
   PHOTON IMAGES, PRE-DECODE & WEBGL GPU WARM-UP
   ======================================================= */

const photonImages = [
  "/media/images/amelicart-sz-card.webp",
  "/media/images/tom-jerry-sz-card.webp",
  "/media/images/dune-cat-sz-card.webp",
];

let photon = null;

Promise.all(
  photonImages.map((src) =>
    loadImage(src, "high")
      .decode()
      .catch(() => {}),
  ),
).then(() => {
  if (gallery && !photon) {
    photon = new PhotonTransition({
      container: gallery,
      images: photonImages,
    });

    photon.setDuration(1000);
    photon.setEasing((t) => t);

    const warmUpGpu = () => {
      try {
        if (Array.isArray(photon._textures)) {
          photon._textures.forEach((tex) => {
            if (tex && photon.renderer) {
              photon.renderer.initTexture?.(tex);
            }
          });
        }

        photon.setDuration(0);
        const rect = gallery.getBoundingClientRect();
        photon.transitionTo(
          0,
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );

        const dur = isMobile() ? 1700 : 1600;

        requestAnimationFrame(() => {
          photon.setDuration(dur); // 1300
        });
      } catch (e) {
        console.warn("Photon pre-warm warning:", e);
      }
    };

    idle(warmUpGpu, 1000);
  }

  // Only start pulling the rest of the assets once the hero is ready.
  prefetchStateAssets();
});

/* =======================================================
   COLLECTOR
   Single rAF loop that only runs while the collector is visible, driven by a
   small phase machine: throwing -> settling -> settled -> hiding -> fading.
   ======================================================= */

const BLANKET_PAD = 10;
const BLANKET_WEDGES = 16;
const BLANKET_SLICE = (Math.PI * 2) / BLANKET_WEDGES;
const BLANKET_SPEED = 0.0015 / 16.667; // rad/ms -> same speed on 60/120/144Hz
const SPRITE_PAD = 24; // room for the baked drop shadow (blur 14 + offset 6)
const ZERO_RECT = { x: 0, y: 0, width: 0, height: 0 };

const collector = {
  button: collectorButton,
  canvas: collectorCanvas,
  ctx: collectorCanvas ? collectorCanvas.getContext("2d") : null,
  data: [],
  images: [],
  index: 0,
  dpr: 1,
  cssWidth: 0,
  cssHeight: 0,
  frame: null,
  lastTick: 0,
  layout: { gallery: ZERO_RECT, button: ZERO_RECT }, // cached; no per-frame layout reads
  state: {
    visible: false,
    phase: "idle",
    phaseStart: 0,
    image: null,
    sprite: null,
    name: "",
    anim: null,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    rotation: 0,
    opacity: 0,
    nameOpacity: 0,
    blanketRotation: 0,
  },
};

const collectorAvailable =
  !!collector.button &&
  !!collector.canvas &&
  !!collector.ctx &&
  !!collector.canvas.parentElement;

if (!collectorAvailable) {
  console.warn(
    "Collector initialization skipped: required collector elements are missing.",
  );
}

function setCollectorButton(active) {
  if (!collector.button) return;
  collector.button.classList.toggle("active", active);
  collector.button.disabled = !active;
}

function setCollectorData(data = []) {
  if (!Array.isArray(data)) {
    console.warn("Collector data must be an array.");
    return;
  }

  collector.data = data.filter(
    (item) =>
      item && typeof item.name === "string" && typeof item.url === "string",
  );
  collector.images = collector.data.map((item) => loadImage(item.url));
  collector.index = 0;

  if (collector.button && collector.data.length > 0) {
    setCollectorButton(true);
  }
}

/* ---------- layout (measured only on resize / throw start) ---------- */

function measureCollector() {
  if (!collectorAvailable) return;
  const parent = collector.canvas.parentElement.getBoundingClientRect();
  const rel = (el) => {
    if (!el) return ZERO_RECT;
    const r = el.getBoundingClientRect();
    return {
      x: r.left - parent.left,
      y: r.top - parent.top,
      width: r.width,
      height: r.height,
    };
  };
  collector.layout.gallery = rel(gallery);
  collector.layout.button = rel(collector.button);
}

function resizeCollector() {
  if (!collectorAvailable) return;
  const parent = collector.canvas.parentElement;
  if (!parent) return;

  const rect = parent.getBoundingClientRect();
  const width = Math.max(0, rect.width);
  const height = Math.max(0, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pxW = Math.round(width * dpr);
  const pxH = Math.round(height * dpr);

  // Assigning canvas.width/height reallocates the backing store even when the
  // value is unchanged, so only do it when something actually changed.
  if (collector.canvas.width !== pxW || collector.canvas.height !== pxH) {
    collector.canvas.width = pxW;
    collector.canvas.height = pxH;
    collector.canvas.style.width = `${width}px`;
    collector.canvas.style.height = `${height}px`;
  }

  collector.dpr = dpr;
  collector.cssWidth = width;
  collector.cssHeight = height;
  collector.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  measureCollector();
  renderCollector();
}

/* ---------- drawing ---------- */

// Bake image + shadow into an offscreen sprite ONCE per throw. Per frame we
// then do a single drawImage instead of re-scaling a large bitmap and
// re-computing a gaussian shadow blur 60+ times a second.
function buildSprite(image, width, height) {
  const dpr = collector.dpr;
  const canvas = document.createElement("canvas");
  const totalW = width + SPRITE_PAD * 2;
  const totalH = height + SPRITE_PAD * 2;
  canvas.width = Math.ceil(totalW * dpr);
  canvas.height = Math.ceil(totalH * dpr);

  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);
  c.shadowColor = "rgba(0,0,0,.35)";
  c.shadowBlur = 14;
  c.shadowOffsetY = 6;
  c.drawImage(image, SPRITE_PAD, SPRITE_PAD, width, height);

  return { canvas, width: totalW, height: totalH };
}

function drawBlanket(g) {
  const ctx = collector.ctx;
  const x = g.x - BLANKET_PAD;
  const y = g.y - BLANKET_PAD;
  const w = g.width + BLANKET_PAD * 2;
  const h = g.height + BLANKET_PAD * 2;
  const radius = Math.hypot(w, h) / 2 + 2; // half-diagonal is enough after clipping

  ctx.save();

  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, 4);
  else ctx.rect(x, y, w, h);
  ctx.clip();

  // Light background once, then ALL dark wedges in a single path / single fill
  // (was 16 separate beginPath+fill calls per frame).
  ctx.fillStyle = themeColors.collectorLight;
  ctx.fillRect(x, y, w, h);

  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(collector.state.blanketRotation);
  ctx.beginPath();
  for (let i = 0; i < BLANKET_WEDGES; i += 2) {
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, i * BLANKET_SLICE, (i + 1) * BLANKET_SLICE);
    ctx.closePath();
  }
  ctx.fillStyle = themeColors.collectorDark;
  ctx.fill();

  ctx.restore();
}

function drawImage() {
  const s = collector.state;
  if (!s.sprite || s.opacity <= 0) return;

  const ctx = collector.ctx;
  ctx.save();
  ctx.globalAlpha = s.opacity;
  ctx.translate(s.x, s.y);
  ctx.rotate(s.rotation);
  ctx.drawImage(
    s.sprite.canvas,
    -s.sprite.width / 2,
    -s.sprite.height / 2,
    s.sprite.width,
    s.sprite.height,
  );
  ctx.restore();
}

function drawName(g) {
  const s = collector.state;
  if (!s.image || s.nameOpacity <= 0 || !s.name) return;

  const ctx = collector.ctx;
  ctx.save();
  ctx.globalAlpha = s.nameOpacity;
  ctx.font = "500 min(3.3vw, 18px) Open Sans";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = themeColors.textPrimary;
  ctx.fillText(s.name, g.x + g.width / 2, g.y + (g.height * 10) / 11);
  ctx.restore();
}

function renderCollector() {
  if (!collectorAvailable) return;

  collector.ctx.clearRect(0, 0, collector.cssWidth, collector.cssHeight);
  if (!collector.state.visible) return;

  const g = collector.layout.gallery;
  drawBlanket(g);
  drawImage();
  // drawName(g);
}

/* ---------- animation loop ---------- */

function setPhase(phase, now) {
  collector.state.phase = phase;
  collector.state.phaseStart = now;
}

function startCollectorLoop() {
  if (collector.frame !== null) return;
  collector.lastTick = 0;
  collector.frame = requestAnimationFrame(collectorTick);
}

function stopCollectorLoop() {
  if (collector.frame !== null) {
    cancelAnimationFrame(collector.frame);
    collector.frame = null;
  }
  collector.lastTick = 0;
}

function collectorTick(now) {
  collector.frame = null;
  const s = collector.state;
  if (!s.visible) return;

  const dt = collector.lastTick
    ? Math.min(now - collector.lastTick, 64)
    : 16.667;
  collector.lastTick = now;
  s.blanketRotation += BLANKET_SPEED * dt;

  const elapsed = now - s.phaseStart;

  switch (s.phase) {
    case "throwing": {
      const a = s.anim;
      const p = clamp(elapsed / a.duration);
      const eased = easeOut(p);

      s.x = a.startX + (a.endX - a.startX) * eased;
      s.y =
        a.startY +
        (a.endY - a.startY) * eased -
        Math.sin(eased * Math.PI) * a.arc;
      s.rotation = Math.sin(eased * Math.PI) * -0.12;
      if (a.replacing) s.opacity = clamp((eased - 0.55) / 0.45);

      if (p >= 1) {
        s.x = a.endX;
        s.y = a.endY;
        s.rotation = 0;
        s.opacity = 1;
        setPhase("settling", now);
      }
      break;
    }
    case "settling": {
      const p = clamp(elapsed / 500);
      s.nameOpacity = easeOut(p);
      if (p >= 1) {
        s.nameOpacity = 1;
        setPhase("settled", now);
      }
      break;
    }
    case "settled":
      if (elapsed >= 1000) setPhase("hiding", now);
      break;
    case "hiding": {
      const p = clamp(elapsed / 500);
      const eased = easeInOut(p);
      s.opacity = 1 - eased;
      s.nameOpacity = 1 - eased;
      if (p >= 1) {
        collector.canvas.classList.remove("is-visible");
        gallery?.classList.remove("collector-active");
        setPhase("fading", now); // lets the CSS fade-out finish
      }
      break;
    }
    case "fading":
      if (elapsed >= 500) {
        resetCollectorVisuals();
        if (collector.index < collector.data.length) {
          collector.button.disabled = false;
        } else {
          setCollectorButton(false);
        }
        renderCollector(); // clears the canvas
        return; // loop stops: nothing is animating anymore
      }
      break;
    default:
      break;
  }

  renderCollector();
  collector.frame = requestAnimationFrame(collectorTick);
}

function resetCollectorVisuals() {
  const s = collector.state;
  s.visible = false;
  s.phase = "idle";
  s.image = null;
  s.sprite = null; // free the offscreen canvas
  s.anim = null;
  s.name = "";
  s.opacity = 0;
  s.nameOpacity = 0;
}

function throwCollector() {
  if (!collectorAvailable || !collector.data.length) return;

  if (collector.index >= collector.data.length) {
    setCollectorButton(false);
    return;
  }

  const image = collector.images[collector.index];
  if (!image || !image.complete || !image.naturalWidth) return;

  updateCachedThemeColors();
  measureCollector(); // the only layout reads for the whole animation

  const g = collector.layout.gallery;
  const b = collector.layout.button;

  const ratio = image.naturalWidth / image.naturalHeight;
  const maxWidth = g.width * 0.58;
  const maxHeight = g.height * 0.62;

  let width = maxWidth;
  let height = width / ratio;
  if (height > maxHeight) {
    height = maxHeight;
    width = height * ratio;
  }

  const s = collector.state;
  const replacing = s.visible && !!s.image;

  s.visible = true;
  s.image = image;
  s.sprite = buildSprite(image, width, height);
  s.name = collector.data[collector.index].name;
  s.width = width;
  s.height = height;
  s.x = b.x + b.width / 2;
  s.y = b.y + b.height / 2;
  s.rotation = 0;
  s.opacity = replacing ? 0 : 1;
  s.nameOpacity = 0;
  s.anim = {
    startX: s.x,
    startY: s.y,
    endX: g.x + g.width / 2,
    endY: g.y + g.height / 2,
    duration: replacing ? 1000 : 1200,
    arc: replacing ? 80 : 150,
    replacing,
  };
  setPhase("throwing", performance.now());

  collector.canvas.classList.add("is-visible");
  gallery?.classList.add("collector-active");

  collector.index++;
  if (collector.index >= collector.data.length) setCollectorButton(false);

  startCollectorLoop();
}

/* =======================================================
   STATE UPDATE
   ======================================================= */

function updateState(index, animate = true) {
  const state = states[index];
  if (!state) return;

  if (ropeContainer) {
    const shouldShowRope = index === 0 && isMobile();

    if (shouldShowRope) {
      ropeContainer.classList.remove("play", "is-visible");
      void ropeContainer.offsetWidth; // intentional: restart the CSS animation
      ropeContainer.classList.add("is-visible");

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          ropeContainer.classList.add("play");
        });
      });
    } else {
      ropeContainer.classList.remove("play", "is-visible");
    }
  }

  renderSlingText(state.text, animate);
  renderStickers(state.stickers || [], animate);

  if (collectorAvailable && collector.button) {
    if (state.collectorBox) {
      setCollectorData(state.collectorBox);
    } else {
      setCollectorButton(false);

      collector.data = [];
      collector.images = [];
      collector.index = 0;

      if (collector.state.visible) {
        stopCollectorLoop();
        resetCollectorVisuals();
        collector.canvas.classList.remove("is-visible");
        gallery?.classList.remove("collector-active");
        renderCollector();
      }
    }
  }
}

/* =======================================================
   PHOTON TRANSITION (THROTTLE-SAFE HANDLER)
   ======================================================= */

function handleGalleryInteraction(clientX, clientY) {
  if (isTransitionLocked || !photon) return;
  if (photon._transitions && photon._transitions.length >= 2) return;

  isTransitionLocked = true;
  gallery.style.pointerEvents = "none";
  gallery.style.cursor = "progress";

  const textureCount =
    Array.isArray(photon._textures) && photon._textures.length
      ? photon._textures.length
      : photonImages.length;
  const currentPhotonIndex =
    typeof photon.currentIdx === "number" ? photon.currentIdx : 0;
  const nextPhotonIndex = (currentPhotonIndex + 1) % textureCount;

  photon.transitionTo(nextPhotonIndex, clientX, clientY);

  requestAnimationFrame(() => {
    currentStateIndex = (currentStateIndex + 1) % states.length;
    updateState(currentStateIndex, true);
  });

  setTimeout(() => {
    isTransitionLocked = false;
    gallery.style.pointerEvents = "auto";
    gallery.style.cursor = "pointer";
  }, 700);
}

if (touchArea) {
  touchArea.addEventListener("click", (event) => {
    handleGalleryInteraction(event.clientX, event.clientY);
  });
}

function positionMemoryPond() {
  if (!gallery || !memoryPondSvg || !magicPondArea) return;

  // all reads first, then writes: one layout pass
  const galleryRect = gallery.getBoundingClientRect();
  const areaRect = magicPondArea.getBoundingClientRect();
  const gap = 15;

  memoryPondSvg.style.left = `${galleryRect.right - areaRect.left + gap}px`;
  memoryPondSvg.style.top = `${galleryRect.top - areaRect.top + galleryRect.height * 0.47}px`; /* 0.6 */
}

/* =======================================================
   RESIZE & THROTTLE OBSERVER
   ======================================================= */

let resizeTimer = null;
let lastWidth = window.innerWidth;

window.addEventListener(
  "resize",
  () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const currentWidth = window.innerWidth;
      updateCachedThemeColors();
      resizeCollector();
      positionMemoryPond();

      if (currentWidth === lastWidth) return;
      lastWidth = currentWidth;
      // updateState already re-renders stickers; the extra renderStickers()
      // call that used to precede it did the same work twice.
      updateState(currentStateIndex, false);
    }, 150);
  },
  { passive: true },
);

/* =======================================================
   ABOUT ME & INIT
   ======================================================= */

if (aboutMeButton) {
  aboutMeButton.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo("/", 500);
  });
}

if (collectorAvailable) {
  collector.button.addEventListener("click", (event) => {
    event.stopPropagation();
    throwCollector();
  });
}

updateState(0, true); // false
resizeCollector();
positionMemoryPond();
// No always-on blanketLoop(): the collector loop starts on throw and stops itself.
