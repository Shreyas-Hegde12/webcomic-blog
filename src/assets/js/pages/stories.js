import { handleBackButtonClick } from "../utils/helpers.js";
import { createMagnifier } from "../utils/magnifier.js";

const config = {
  code: "brownie",
  pdfUrl: "/media/files/book.pdf",
  mapZoom: 1.7 /* 1.8 */,
};

const elements = {};

function cacheElements() {
  const q = (selector) => document.querySelector(selector);
  const qa = (selector) => document.querySelectorAll(selector);

  elements.lock = q(".lock");
  elements.bookWrapInner = q(".book-wrap__inner");
  elements.lockPatternBackground = q(".lock-pattern-background");
  elements.lockThumbnail = q(".lock-thumbnail");
  elements.lockImage = q(".lock-thumbnail img");
  elements.lockStickers = qa(".lock-stickers");
  elements.map = q(".the-map");
  elements.mapContent = q(".map-content");
  elements.mapImage = q(".zoom-container img");
  elements.lens = q(".zoom-container > .lens");
  elements.zoomContainer = q(".zoom-container");
  elements.passInput = q(".code-input");
  elements.passSubmitButton = q(".code-submit");
  elements.firstPage = q(".first-page");
  elements.bookWrap = q(".book-wrap");
  elements.pdfViewer = q(" pdf-viewer");
  elements.backButton = q(".back-button");
}

function showLock() {
  if (!elements.lock) return;

  elements.lock.style.opacity = "1";
  elements.lock.style.pointerEvents = "auto";
  if (elements.lockThumbnail) {
    elements.lockThumbnail.style.animation = "8s map-float infinite";
  }
}

export function openMap() {
  if (!elements.map) return;

  // elements.lockThumbnail.style.opacity = "0";

  elements.lockStickers.forEach((sticker) => {
    sticker.classList.add("inactive");
  });

  elements.lockPatternBackground.classList.add("hidden");
  // elements.bookWrapInner.classList.add("active");

  // elements.bookWrap.style.aspectRatio = "4 / 5.5";

  if (elements.lockImage) {
    elements.lockImage.style.transition = "transform 1s ease";
    elements.lockImage.style.transform = "scale(0) rotate(80deg)";
  }

  elements.map.style.display = "flex";
  elements.mapContent?.classList.add("opening-map");

  createMagnifier({
    source: "/media/images/map2.webp",
    area: ".zoom-container",
    interaction: ".the-map",
    zoom: config.mapZoom,
    overflow: 30,

    lens: {
      size: "50%" /* 38% */,
      posX: "56%",
      posY: "48%",
      outside: "var(--color-bg-surface-two)",
    },
  });

  if (elements.bookWrapInner) {
    elements.bookWrapInner.style.background = getComputedStyle(
      elements.map,
    ).getPropertyValue("--locked-background-focus");
  }
}

export function tryCode() {
  const button = elements.passSubmitButton;
  const input = elements.passInput;

  if (!button || !input) return;

  button.classList.add("animate-bubbly-touch");
  setTimeout(() => button.classList.remove("animate-bubbly-touch"), 1100);

  const isSuccess =
    input.value.replace(/\s+/g, "").toLowerCase() === config.code;

  button.style.background = isSuccess ? "green" : "red";
  button.style.color = "white";
  button.innerHTML = isSuccess ? "Right" : "Wrong";

  setTimeout(() => {
    if (isSuccess) {
      [
        elements.firstPage,
        elements.map,
        elements.lock,
        elements.lockThumbnail,
      ].forEach((el) => el && (el.style.display = "none"));

      // elements.bookWrap?.classList.add("book-opened");
      elements.bookWrapInner.classList.add("active");

      elements.pdfViewer?.setAttribute("src", config.pdfUrl);
    } else {
      button.style.background = "var(--color-bg-surface-two)";
      button.style.color = "var(--color-text-primary)";
      button.innerHTML = "Try";
    }
  }, 500);
}

function initialize() {
  cacheElements();

  elements.lock?.addEventListener("click", openMap);

  elements.passInput?.addEventListener("touchstart", (e) =>
    e.stopPropagation(),
  );

  elements.passSubmitButton?.addEventListener("touchstart", (e) => {
    e.stopPropagation();
    tryCode();
  });

  elements.passSubmitButton?.addEventListener("click", (e) => {
    e.preventDefault();
    tryCode();
  });

  elements.backButton?.addEventListener("click", () => {
    handleBackButtonClick(elements.backButton);
  });

  setTimeout(showLock, 100);
}

// Top-level module execution
initialize();
