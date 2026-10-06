// Story Page
const StoryBook = (() => {
  const config = {
    code: "brownie",
    pdfUrl: "/media/files/book.pdf",
    mapZoom: 1.8,
  };

  const elements = {};

  function cacheElements() {
    const q = (selector) => document.querySelector(selector);

    elements.lock = q(".story-book .lock");
    elements.lockThumbnail = q(".story-book .lock-thumbnail");
    elements.lockImage = q(".story-book .lock-thumbnail img");
    elements.map = q(".story-book .the-map");
    elements.mapContent = q(".story-book .map-content");
    elements.mapImage = q(".story-book .zoom-container img");
    elements.lens = q(".story-book .zoom-container > .lens");
    elements.zoomContainer = q(".story-book .zoom-container");
    elements.passInput = q(".story-book .code-input");
    elements.passSubmitButton = q(".code-submit");
    elements.firstPage = q(".story-book .first-page");
    elements.bookWrap = q(".story-book .book-wrap");
    elements.pdfViewer = q(".story-book pdf-viewer");
    elements.backButton = q(".back-button");
  }

  function showLock() {
    if (!elements.lock) return;

    elements.lock.style.opacity = "1";
    elements.lock.style.pointerEvents = "auto";
    if (elements.lockThumbnail) {
      elements.lockThumbnail.style.animation = "8s map_float infinite";
    }
  }

  function openMap() {
    if (!elements.lockThumbnail || !elements.map) return;

    elements.lockThumbnail.style.opacity = "0";

    if (elements.lockImage) {
      elements.lockImage.style.transition = "transform 1s ease";
      elements.lockImage.style.transform = "scale(0) rotate(80deg)";
    }

    elements.map.style.display = "flex";
    elements.mapContent?.classList.add("opening-map");

    loadScript("/assets/js/modules/magnifier.js").then(() => {
      createMagnifier({
        source: "/media/images/map2.webp",
        area: ".zoom-container",
        interaction: ".the-map",
        zoom: 1.8,
        overflow: 30,

        lens: {
          size: "40%",
          posX: "70%",
          posY: "55%",
          outside: "var(--color-bg-surface)",
        },
      });
    });

    if (elements.lock) {
      elements.lock.style.background = getComputedStyle(
        elements.map,
      ).getPropertyValue("--locked-background-focus");
    }
  }

  function tryCode() {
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

        elements.bookWrap?.classList.add("book-opened");
        elements.pdfViewer?.setAttribute("src", config.pdfUrl);
      } else {
        button.style.background = "var(--color-bg-surface)";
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

    setTimeout(showLock, 1000);
  }

  return { initialize, openMap, tryCode };
})();

StoryBook.initialize();

window.openMap = StoryBook.openMap;
window.tryCode = StoryBook.tryCode;
