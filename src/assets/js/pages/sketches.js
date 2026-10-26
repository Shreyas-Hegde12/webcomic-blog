import { handleBackButtonClick, playAnimation } from "../utils/helpers.js";

const sketches = [
  {
    name: "College Notebook",
    url: "/media/files/notebook.pdf",
  },
  {
    name: "Just sketches",
    url: "/media/files/scratch-pad.pdf",
  },
  {
    name: "Notebook (raw)",
    url: "/media/files/notebook-scan-raw.pdf",
  },
];

const SCROLL_ACCELERATION = 8;
const MAX_SCROLL_SPEED = 30;
const FRICTION = 0.9;
const MIN_VELOCITY = 1;

let scrollAnimation;
let scrollVelocity = 0;
let isPointerDown = false;
let isFirstSketch = true;

function renderSketchList(sketchListElement) {
  sketchListElement.innerHTML = sketches
    .map(
      (sketch, index) => `
        <button
          class="sketch-tag"
          type="button"
          data-index="${index}"
        >
          <span class="hidden!">${index + 1}</span>
          ${sketch.name}
        </button>
      `,
    )
    .join("");
}

function startScroll(scrollContainer, direction) {
  isPointerDown = true;
  cancelAnimationFrame(scrollAnimation);

  const scroll = () => {
    if (!isPointerDown) return;

    scrollVelocity += direction * SCROLL_ACCELERATION;
    scrollVelocity = Math.max(
      -MAX_SCROLL_SPEED,
      Math.min(MAX_SCROLL_SPEED, scrollVelocity),
    );

    scrollContainer.scrollLeft += scrollVelocity;
    scrollAnimation = requestAnimationFrame(scroll);
  };

  scrollAnimation = requestAnimationFrame(scroll);
}

function stopScroll(scrollContainer) {
  isPointerDown = false;
  cancelAnimationFrame(scrollAnimation);

  const momentum = () => {
    scrollContainer.scrollLeft += scrollVelocity;
    scrollVelocity *= FRICTION;

    if (Math.abs(scrollVelocity) < MIN_VELOCITY) {
      scrollVelocity = 0;
      scrollAnimation = null;
      return;
    }

    scrollAnimation = requestAnimationFrame(momentum);
  };

  scrollAnimation = requestAnimationFrame(momentum);
}

function initSketchViewer() {
  const DOM = {
    backButton: document.querySelector(".back-button"),
    sketchContainer: document.querySelector(".sketch-viewer"),
    pdfViewer: document.querySelector(".sketch-pdf"),
    sketchList: document.querySelector(".sketch-list"),
    sketchTags: document.querySelector(".sketch-tags"),
    leftScrollButton: document.querySelector(".scroll-button.left"),
    rightScrollButton: document.querySelector(".scroll-button.right"),
  };

  if (!DOM.sketchList) return;

  renderSketchList(DOM.sketchList);

  DOM.backButton?.addEventListener("click", () => {
    handleBackButtonClick(DOM.backButton);
  });

  DOM.sketchList.addEventListener("click", (event) => {
    const tag = event.target.closest(".sketch-tag");
    if (!tag) return;

    DOM.sketchList
      .querySelector(".sketch-tag.active")
      ?.classList.remove("active");

    tag.classList.add("active");
    playAnimation(tag, "animate-soft-touch", 1200);

    if (navigator.vibrate) {
      navigator.vibrate(10);
    }

    const { url } = sketches[tag.dataset.index];

    if (!isFirstSketch) {
      DOM.pdfViewer?.setAttribute("src", url);
      return;
    }

    isFirstSketch = false;
    // DOM.pdfViewer?.classList.add("bg-[#222]");

    setTimeout(() => {
      DOM.pdfViewer?.setAttribute("src", url);
      DOM.sketchContainer?.classList.add("active");
    }, 1000);
  });

  if (DOM.sketchTags) {
    DOM.leftScrollButton?.addEventListener("pointerdown", (event) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      startScroll(DOM.sketchTags, -1);
    });

    DOM.rightScrollButton?.addEventListener("pointerdown", (event) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      startScroll(DOM.sketchTags, 1);
    });

    DOM.leftScrollButton?.addEventListener("pointerup", () =>
      stopScroll(DOM.sketchTags),
    );
    DOM.rightScrollButton?.addEventListener("pointerup", () =>
      stopScroll(DOM.sketchTags),
    );

    DOM.leftScrollButton?.addEventListener("pointercancel", () =>
      stopScroll(DOM.sketchTags),
    );
    DOM.rightScrollButton?.addEventListener("pointercancel", () =>
      stopScroll(DOM.sketchTags),
    );
  }
}

// Top-level module execution
initSketchViewer();
