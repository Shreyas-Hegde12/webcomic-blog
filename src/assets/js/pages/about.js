import { PhotonTransition } from "../utils/photon-transition.js";
import { navigateTo } from "../utils/helpers.js";

/* =======================================================
   DOM CACHE & INITIALIZATION
   ======================================================= */

const gallery = document.querySelector("#gallery");
const touchArea = gallery;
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
   STATE DATA
   ======================================================= */

const states = [
  {
    text: " Hi, I am Shreyas / And I don't play guitar",
    stickers: [
      {
        src: "/media/images/star.svg",
        top: "45%",
        left: "7%",
        size: "min(6vw, 65px)",
        animation: "float",
        filter: "squigglevision",
        hide: ["mobile"],
      },
      {
        src: "/media/images/pixel-heart.svg",
        top: "50%",
        left: "15%",
        size: "90px",
        animation: "spring",
        filter: "squigglevision",
        hide: ["mobile", "tablet", "desktop"],
      },
      {
        src: "/media/images/pencil.svg",
        top: "10%",
        left: "80%",
        size: "min(10vw, 100px)",
        animation: "spring",
        filter: "squigglevision",
        hide: ["mobile"],
      },
    ],
  },
  {
    text: "And I ❤️ Cartoons",
    stickers: [
      {
        src: "/media/images/stickers/tom-face.webp",
        top: "4%",
        left: "5%",
        size: "clamp(75px, 7.5vw, 90px)",
        animation: "float",
        audio: "/media/music/sfx/tom-gulp.mp3",
      },
      {
        src: "/media/images/stickers/jerry-popcorn.webp",
        top: "15%",
        left: "18%",
        size: "clamp(70px, 8vw, 120px)",
        animation: "hover",
        audio: "/media/music/sfx/popcorn-sfx.mp3",
        hide: ["tablet"],
      },
      {
        src: "/media/images/stickers/smiling-jerry-book.webp",
        top: "40%",
        left: "8%",
        size: "clamp(70px, 7vw, 85px)",
        animation: "spring",
        audio: "/media/music/sfx/tom-ahaaa.mp3",
      },
      {
        src: "/media/images/stickers/surprised-jerry.webp",
        top: "20%",
        left: "85%",
        size: "clamp(85px, 10vw, 95px)",
        animation: "spin",
        audio: "/media/music/sfx/tom-jerry-theme.mp3",
        hide: ["mobile"],
      },
    ],
    collectorBox: [
      { name: "Shinchan", url: "/media/images/stickers/shinchan-1.webp" },
      { name: "Shinchan", url: "/media/images/stickers/shinchan-2.webp" },
      { name: "Shinchan", url: "/media/images/stickers/shinchan-3.webp" },
      { name: "Courage", url: "/media/images/stickers/courage-dog-1.webp" },
      { name: "Courage", url: "/media/images/stickers/courage-dog-2.webp" },
      { name: "Courage", url: "/media/images/stickers/courage-dog-3.webp" },
      { name: "We Bare Bears", url: "/media/images/stickers/webarebears.webp" },
    ],
  },
  {
    text: "My All Time Favs",
    stickers: [
      {
        src: "/media/images/harry-potter-poster.webp",
        top: "5%",
        left: "3%",
        size: "min(13vw, 145px)",
        animation: "float",
        audio: "/media/music/harry-potter-theme.mp3",
      },
      {
        src: "/media/images/dune-poster.webp",
        top: "10%",
        left: "18%",
        size: "min(13vw, 145px)",
        animation: "hover",
        audio: "/media/music/dune-theme.mp3",
        hide: ["tablet"],
      },
      {
        src: "/media/images/sherlock-poster.webp",
        top: "40%",
        left: "7%",
        size: "min(13vw, 135px)",
        animation: "hover",
        audio: "/media/music/sherlock-theme.mp3",
        minViewport: 768,
      },
      {
        src: "/media/images/interstellar-poster.webp",
        top: "7%",
        left: "82%",
        size: "min(12vw, 125px)",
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
   AUDIO UNLOCK & TRACKING
   ======================================================= */

let audioUnlocked = false;
let audioContext = null;
const stickerAudioCache = new Map();

function stopAllStickerAudio() {
  stickerAudioCache.forEach((audio) => {
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore abort errors
    }
  });
}

function unlockAudio() {
  if (audioUnlocked) return;

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioContext = new AudioContextClass();
      if (audioContext.state === "suspended") {
        audioContext.resume().catch(() => {});
      }
    }
  } catch (error) {
    console.warn("Audio unlock failed:", error);
  } finally {
    audioUnlocked = true;
    document.removeEventListener("pointerdown", unlockAudio);
    document.removeEventListener("click", unlockAudio);
  }
}

document.addEventListener("pointerdown", unlockAudio, {
  once: true,
  passive: true,
});
document.addEventListener("click", unlockAudio, { once: true, passive: true });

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

  dynamicText.innerHTML = "";
  const fragment = document.createDocumentFragment();

  String(text ?? "")
    .split("")
    .forEach((character, index) => {
      if (character === "/") {
        fragment.appendChild(document.createElement("br"));
        return;
      }

      const span = document.createElement("span");
      span.classList.add("sling-letter");
      span.textContent = character === " " ? "\u00A0" : character;

      if (!animate) {
        span.style.transition = "none";
      } else {
        span.style.transitionDelay = `${(index * 0.03).toFixed(3)}s`;
      }

      fragment.appendChild(span);
    });

  dynamicText.appendChild(fragment);
  const letters = dynamicText.querySelectorAll(".sling-letter");

  if (!animate) {
    letters.forEach((span) => {
      span.classList.add("visible");
      void span.offsetWidth;
      span.style.transition = "";
    });
    return;
  }

  requestAnimationFrame(() => {
    letters.forEach((span) => span.classList.add("visible"));
  });
}

/* =======================================================
   STICKER AUDIO
   ======================================================= */

function attachStickerAudio(wrapper, audioUrl) {
  if (!wrapper || !audioUrl) return;

  let audio = stickerAudioCache.get(audioUrl);
  if (!audio) {
    audio = new Audio(audioUrl);
    audio.preload = "auto";
    stickerAudioCache.set(audioUrl, audio);
  }

  const playAudio = () => {
    if (!audioUnlocked) return;
    audio.currentTime = 0;
    audio.play().catch((error) => {
      if (error?.name !== "AbortError") {
        console.warn("Sticker audio playback failed:", error?.message || error);
      }
    });
  };

  const stopAudio = () => {
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore failures
    }
  };

  wrapper.addEventListener("mouseenter", playAudio);
  wrapper.addEventListener("mouseleave", stopAudio);
  wrapper.addEventListener("pointerdown", playAudio, { passive: true });
  wrapper.addEventListener("pointerleave", stopAudio, { passive: true });
  wrapper.addEventListener("pointercancel", stopAudio, { passive: true });
}

/* =======================================================
   STICKER RENDERING
   ======================================================= */

function renderStickers(stickersData, animate = true) {
  if (!stickersContainer) return;

  stopAllStickerAudio();

  // Instantly wipe old stickers without waiting for delayed transitions
  stickersContainer.innerHTML = "";

  if (!Array.isArray(stickersData) || stickersData.length === 0) return;

  const isMobile = window.innerWidth <= 768;
  const fragment = document.createDocumentFragment();

  stickersData.forEach((data, index) => {
    if (!data || typeof data.src !== "string") return;
    if (data.minViewport && window.innerWidth < data.minViewport) return;

    const wrapper = document.createElement("div");
    wrapper.classList.add("sticker-wrapper");

    if (!isMobile) {
      if (data.top != null) wrapper.style.top = data.top;
      if (data.left != null) wrapper.style.left = data.left;
      wrapper.style.width = data.size || "80px";
      wrapper.style.height = data.size || "80px";
    } else {
      wrapper.classList.add("flex-row");
    }

    if (Array.isArray(data.hide)) {
      data.hide.forEach((device) => {
        if (["mobile", "tablet", "desktop"].includes(device)) {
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
    content.classList.add("sticker-content");

    if (data.src.toLowerCase().endsWith(".svg")) {
      content.classList.add("svg");
      content.style.maskImage = `url("${data.src}")`;
      content.style.maskPosition = "center";
      content.style.maskSize = "contain";
      content.style.maskRepeat = "no-repeat";
      content.style.webkitMaskImage = `url("${data.src}")`;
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
    attachStickerAudio(wrapper, data.audio);
  });

  stickersContainer.appendChild(fragment);

  const newStickers = stickersContainer.querySelectorAll(".sticker-wrapper");
  if (!animate) {
    newStickers.forEach((wrapper) => {
      wrapper.classList.add("visible");
      void wrapper.offsetWidth;
      wrapper.style.transition = "";
    });
  } else {
    requestAnimationFrame(() => {
      newStickers.forEach((wrapper) => wrapper.classList.add("visible"));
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
  photonImages.map((src) => {
    const img = new Image();
    img.src = src;
    return img.decode().catch(() => {});
  }),
).then(() => {
  if (gallery && !photon) {
    photon = new PhotonTransition({
      container: gallery,
      images: photonImages,
    });

    photon.setDuration(2000);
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

        requestAnimationFrame(() => {
          photon.setDuration(2000);
        });
      } catch (e) {
        console.warn("Photon pre-warm warning:", e);
      }
    };

    if ("requestIdleCallback" in window) {
      requestIdleCallback(warmUpGpu, { timeout: 1000 });
    } else {
      setTimeout(warmUpGpu, 300);
    }
  }
});

/* =======================================================
   COLLECTOR
   ======================================================= */

const collector = {
  button: collectorButton,
  canvas: collectorCanvas,
  ctx: collectorCanvas ? collectorCanvas.getContext("2d") : null,
  data: [],
  images: [],
  index: 0,
  dpr: 1,
  frame: null,
  hideTimer: null,
  currentIndex: 0,
  state: {
    visible: false,
    phase: "idle",
    image: null,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    rotation: 0,
    opacity: 0,
    nameOpacity: 0,
    blanketRotation: 0,
    shownUntil: 0,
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

function setCollectorData(data = []) {
  if (!Array.isArray(data)) {
    console.warn("Collector data must be an array.");
    return;
  }

  collector.data = data.filter(
    (item) =>
      item && typeof item.name === "string" && typeof item.url === "string",
  );
  collector.images = collector.data.map((item) => {
    const image = new Image();
    image.decoding = "async";
    image.src = item.url;
    return image;
  });

  collector.index = 0;
  if (collector.button && collector.data.length > 0) {
    collector.button.disabled = false;
    collector.button.classList.add("active");
  }
}

function resizeCollector() {
  if (!collectorAvailable) return;
  const parent = collector.canvas.parentElement;
  if (!parent) return;

  const rect = parent.getBoundingClientRect();
  const width = Math.max(0, rect.width);
  const height = Math.max(0, rect.height);

  collector.dpr = Math.min(window.devicePixelRatio || 1, 2);
  collector.canvas.width = Math.round(width * collector.dpr);
  collector.canvas.height = Math.round(height * collector.dpr);
  collector.canvas.style.width = `${width}px`;
  collector.canvas.style.height = `${height}px`;

  collector.ctx.setTransform(collector.dpr, 0, 0, collector.dpr, 0, 0);
  renderCollector();
}

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const easeOut = (v) => 1 - Math.pow(1 - v, 3);
const easeInOut = (v) =>
  v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;

function getRect(element) {
  if (!element || !collector.canvas?.parentElement) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  const rect = element.getBoundingClientRect();
  const parent = collector.canvas.parentElement.getBoundingClientRect();
  return {
    x: rect.left - parent.left,
    y: rect.top - parent.top,
    width: rect.width,
    height: rect.height,
  };
}

function drawPie(x, y, width, height, rotation) {
  const ctx = collector.ctx;
  if (!ctx) return;

  const cx = x + width / 2;
  const cy = y + height / 2;
  const radius = Math.hypot(width, height);
  const count = 16;
  const slice = (Math.PI * 2) / count;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();

  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.translate(-cx, -cy);

  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, i * slice, (i + 1) * slice);
    ctx.closePath();
    ctx.fillStyle =
      i & 1 ? themeColors.collectorLight : themeColors.collectorDark;
    ctx.fill();
  }
  ctx.restore();
}

function drawBlanket(galleryRect) {
  if (!collector.ctx) return;
  const padding = 10;
  const x = galleryRect.x - padding;
  const y = galleryRect.y - padding;
  const width = galleryRect.width + padding * 2;
  const height = galleryRect.height + padding * 2;

  collector.ctx.save();
  collector.ctx.beginPath();
  collector.ctx.roundRect(x, y, width, height, 4);
  collector.ctx.clip();
  drawPie(x, y, width, height, collector.state.blanketRotation);
  collector.ctx.restore();
}

function drawImage() {
  const s = collector.state;
  if (!s.image || s.opacity <= 0 || !collector.ctx) return;

  const ctx = collector.ctx;
  ctx.save();
  ctx.globalAlpha = s.opacity;
  ctx.translate(s.x, s.y);
  ctx.rotate(s.rotation);

  ctx.shadowColor = "rgba(0,0,0,.35)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  ctx.drawImage(s.image, -s.width / 2, -s.height / 2, s.width, s.height);
  ctx.restore();
}

function drawName(galleryRect) {
  const s = collector.state;
  if (!s.image || s.nameOpacity <= 0 || !collector.ctx) return;

  const item = collector.data[collector.currentIndex];
  if (!item) return;

  const ctx = collector.ctx;
  const textX = galleryRect.x + galleryRect.width / 2;
  const textY = galleryRect.y + galleryRect.height + 28;

  ctx.save();
  ctx.globalAlpha = s.nameOpacity;
  ctx.font = "500 12px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = themeColors.textPrimary;
  ctx.fillText(item.name, textX, textY);
  ctx.restore();
}

function renderCollector() {
  if (!collectorAvailable) return;
  const width = collector.canvas.width / collector.dpr;
  const height = collector.canvas.height / collector.dpr;

  collector.ctx.clearRect(0, 0, width, height);
  if (!collector.state.visible) return;

  const galleryRect = getRect(gallery);
  drawBlanket(galleryRect);
  drawImage();
  drawName(galleryRect);
}

function cancelCollectorAnimation() {
  if (collector.frame !== null) {
    cancelAnimationFrame(collector.frame);
    collector.frame = null;
  }
  if (collector.hideTimer !== null) {
    clearTimeout(collector.hideTimer);
    collector.hideTimer = null;
  }
}

function throwCollector() {
  if (!collectorAvailable || !collector.data.length) return;

  if (collector.index >= collector.data.length) {
    collector.button.disabled = true;
    collector.button.classList.remove("active");
    return;
  }

  const image = collector.images[collector.index];
  collector.currentIndex = collector.index;

  if (!image || !image.complete || !image.naturalWidth) return;

  const galleryRect = getRect(gallery);
  const buttonRect = getRect(collector.button);

  const startX = buttonRect.x + buttonRect.width / 2;
  const startY = buttonRect.y + buttonRect.height / 2;
  const endX = galleryRect.x + galleryRect.width / 2;
  const endY = galleryRect.y + galleryRect.height / 2;

  const ratio = image.naturalWidth / image.naturalHeight;
  const maxWidth = galleryRect.width * 0.58;
  const maxHeight = galleryRect.height * 0.62;

  let width = maxWidth;
  let height = width / ratio;
  if (height > maxHeight) {
    height = maxHeight;
    width = height * ratio;
  }

  const replacing = collector.state.visible && !!collector.state.image;
  cancelCollectorAnimation();

  collector.state.visible = true;
  collector.state.phase = "throwing";
  collector.state.image = image;
  collector.state.width = width;
  collector.state.height = height;
  collector.state.x = startX;
  collector.state.y = startY;
  collector.state.rotation = 0;
  collector.state.opacity = replacing ? 0 : 1;
  collector.state.nameOpacity = 0;

  collector.canvas.classList.add("is-visible");
  gallery.classList.add("collector-active");

  const duration = replacing ? 700 : 900;
  const arc = replacing ? 80 : 150;
  const start = performance.now();

  function animate(now) {
    const p = clamp((now - start) / duration);
    const eased = easeOut(p);

    collector.state.x = startX + (endX - startX) * eased;
    collector.state.y =
      startY + (endY - startY) * eased - Math.sin(eased * Math.PI) * arc;
    collector.state.rotation = Math.sin(eased * Math.PI) * -0.12;

    if (replacing) {
      collector.state.opacity = clamp((eased - 0.55) / 0.45);
    }

    renderCollector();

    if (p < 1) {
      collector.frame = requestAnimationFrame(animate);
      return;
    }

    collector.frame = null;
    settleCollector(galleryRect);
  }

  collector.frame = requestAnimationFrame(animate);
  collector.index++;

  if (collector.index >= collector.data.length) {
    collector.button.disabled = true;
    collector.button.classList.remove("active");
  }
}

function settleCollector(galleryRect) {
  const s = collector.state;
  s.x = galleryRect.x + galleryRect.width / 2;
  s.y = galleryRect.y + galleryRect.height / 2;
  s.rotation = 0;
  s.opacity = 1;
  s.phase = "settling";

  const start = performance.now();

  function fadeName(now) {
    const p = clamp((now - start) / 500);
    s.nameOpacity = easeOut(p);
    renderCollector();

    if (p < 1) {
      collector.frame = requestAnimationFrame(fadeName);
      return;
    }

    s.nameOpacity = 1;
    s.phase = "settled";
    s.shownUntil = performance.now() + 1000;
    collector.frame = requestAnimationFrame(waitCollector);
  }

  collector.frame = requestAnimationFrame(fadeName);
}

function waitCollector(now) {
  if (collector.state.phase !== "settled") {
    collector.frame = null;
    return;
  }

  if (now < collector.state.shownUntil) {
    collector.frame = requestAnimationFrame(waitCollector);
    return;
  }

  collector.frame = null;
  hideCollector();
}

function hideCollector() {
  const start = performance.now();

  function hide(now) {
    const p = clamp((now - start) / 500);
    const eased = easeInOut(p);

    collector.state.opacity = 1 - eased;
    collector.state.nameOpacity = 1 - eased;
    renderCollector();

    if (p < 1) {
      collector.frame = requestAnimationFrame(hide);
      return;
    }

    collector.frame = null;
    collector.canvas.classList.remove("is-visible");
    gallery.classList.remove("collector-active");

    collector.hideTimer = setTimeout(() => {
      collector.state.visible = false;
      collector.state.phase = "idle";
      collector.state.image = null;
      collector.state.opacity = 0;
      collector.state.nameOpacity = 0;
      collector.hideTimer = null;

      if (collector.index >= collector.data.length) {
        collector.button.disabled = true;
        collector.button.classList.remove("active");
      } else {
        collector.button.disabled = false;
      }
      renderCollector();
    }, 500);
  }

  collector.frame = requestAnimationFrame(hide);
}

function blanketLoop() {
  if (collectorAvailable && collector.state.visible) {
    collector.state.blanketRotation += 0.0015;
    renderCollector();
  }
  requestAnimationFrame(blanketLoop);
}

/* =======================================================
   STATE UPDATE
   ======================================================= */

function updateState(index, animate = true) {
  const state = states[index];
  if (!state) return;

  if (ropeContainer) {
    const isMobile = window.innerWidth <= 768;
    const shouldShowRope = index === 0 && isMobile;

    if (shouldShowRope) {
      ropeContainer.classList.remove("play", "is-visible");
      void ropeContainer.offsetWidth;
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
      collector.button.classList.add("active");
      collector.button.disabled = false;
      setCollectorData(state.collectorBox);
    } else {
      collector.button.classList.remove("active");
      collector.button.disabled = true;

      collector.data = [];
      collector.images = [];
      collector.index = 0;

      cancelCollectorAnimation();

      if (collector.state.visible) {
        collector.state.visible = false;
        collector.state.phase = "idle";
        collector.state.image = null;
        collector.state.opacity = 0;
        collector.state.nameOpacity = 0;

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

  const galleryRect = gallery.getBoundingClientRect();
  const areaRect = magicPondArea.getBoundingClientRect();
  const gap = 10;

  memoryPondSvg.style.left = `${galleryRect.right - areaRect.left + gap}px`;
  memoryPondSvg.style.top = `${galleryRect.top - areaRect.top + galleryRect.height * 0.47}px`;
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
      renderStickers(states[currentStateIndex]?.stickers || [], false);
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

updateState(0, true);
resizeCollector();
positionMemoryPond();
blanketLoop();

if (collectorAvailable) {
  collector.button.addEventListener("click", (event) => {
    event.stopPropagation();
    throwCollector();
  });
}
