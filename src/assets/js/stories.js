function magnifier({ image, lens, container, zoom = 1.8 }) {
  if (!image || !lens || !container) return;

  lens.style.backgroundImage = `url(${image.getAttribute("data-src")})`;

  let startPointerX = 0;
  let startPointerY = 0;
  let startLensX = 0;
  let startLensY = 0;

  let containerWidth = 0;
  let containerHeight = 0;
  let lensWidth = 0;
  let lensHeight = 0;

  function updateDimensions() {
    containerWidth = container.offsetWidth;
    containerHeight = container.offsetHeight;
    lensWidth = lens.offsetWidth;
    lensHeight = lens.offsetHeight;

    lens.style.backgroundSize = `${zoom * image.offsetWidth}px ${
      zoom * image.offsetHeight
    }px`;
  }

  function startZoom(event) {
    if (
      event.target.tagName === "INPUT" ||
      event.target.tagName === "TEXTAREA" ||
      (event.touches && event.touches.length > 1)
    ) {
      return;
    }

    event.preventDefault();
    updateDimensions();

    const pointer = event.touches ? event.touches[0] : event;

    startPointerX = pointer.clientX;
    startPointerY = pointer.clientY;

    startLensX =
      parseInt(lens.style.left, 10) ||
      parseInt(window.getComputedStyle(lens).left, 10) ||
      0;

    startLensY =
      parseInt(lens.style.top, 10) ||
      parseInt(window.getComputedStyle(lens).top, 10) ||
      0;

    container.style.cursor = "grabbing";
    window.document.body.style.cursor = "grabbing";

    window.addEventListener("mousemove", moveLens);
    window.addEventListener("mouseup", endZoom);
    window.addEventListener("touchmove", moveLens, { passive: false });
    window.addEventListener("touchend", endZoom);
  }

  function moveLens(event) {
    event.preventDefault();

    const pointer = event.touches ? event.touches[0] : event;

    const deltaX = pointer.clientX - startPointerX;
    const deltaY = pointer.clientY - startPointerY;

    const newLensX = Math.max(
      0,
      Math.min(startLensX + deltaX, containerWidth - lensWidth),
    );

    const newLensY = Math.max(
      0,
      Math.min(startLensY + deltaY, containerHeight - lensHeight),
    );

    lens.style.left = `${newLensX}px`;
    lens.style.top = `${newLensY}px`;

    lens.style.backgroundPosition = `-${zoom * newLensX}px -${
      zoom * newLensY
    }px`;
  }

  function endZoom() {
    container.style.cursor = "grab";
    window.document.body.style.cursor = "default";

    window.removeEventListener("mousemove", moveLens);
    window.removeEventListener("mouseup", endZoom);
    window.removeEventListener("touchmove", moveLens);
    window.removeEventListener("touchend", endZoom);
  }

  container.addEventListener("mousedown", startZoom);
  container.addEventListener("touchstart", startZoom, { passive: false });

  window.addEventListener("resize", updateDimensions);

  updateDimensions();
}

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

    magnifier({
      image: elements.mapImage,
      lens: elements.lens,
      container: elements.zoomContainer,
      zoom: config.mapZoom,
    });

    if (elements.lock) {
      elements.lock.style.background = getComputedStyle(elements.map).getPropertyValue("--locked-background-focus");
    }
  }

  function tryCode() {
    const button = elements.passSubmitButton;
    const input = elements.passInput;

    if (!button || !input) return;

    button.classList.add("animate-bubbly-touch");
    setTimeout(() => button.classList.remove("animate-bubbly-touch"), 1100);

    const isSuccess = input.value.replace(/\s+/g, "").toLowerCase() === config.code;

    button.style.background = isSuccess ? "green" : "red";
    button.style.color = "white";
    button.innerHTML = isSuccess ? "Right" : "Wrong";

    setTimeout(() => {
      if (isSuccess) {
        [elements.firstPage, elements.map, elements.lock, elements.lockThumbnail]
          .forEach(el => el && (el.style.display = "none"));

        elements.bookWrap?.classList.add("book-opened");
        elements.pdfViewer?.setAttribute("src", config.pdfUrl);
      } else {
        button.style.background = "var(--color-bg-muted)";
        button.style.color = "var(--color-text-primary)";
        button.innerHTML = "Enter";
      }
    }, 500);
  }

  function initialize() {
    cacheElements();

    elements.lock?.addEventListener("click", openMap);

    elements.passInput?.addEventListener("touchstart", (e) => e.stopPropagation());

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