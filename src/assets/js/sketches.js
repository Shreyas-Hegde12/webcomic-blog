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

const DOM = {
  backButton: document.querySelector(".back-button"),
  viewer: document.querySelector(".sketch-viewer"),
  cover: document.querySelector(".sketch-cover"),
  pdfViewer: document.querySelector(".sketch-pdf"),
  sketchList: document.querySelector(".sketch-list"),
  sketchTags: document.querySelector(".sketch-tags"),
  leftScrollButton: document.querySelector(".scroll-button.left"),
  rightScrollButton: document.querySelector(".scroll-button.right"),
};

let scrollAnimation;
let scrollVelocity = 0;
let isPointerDown = false;

const SCROLL_ACCELERATION = 0.35;
const MAX_SCROLL_SPEED = 8;
const FRICTION = 0.95;
const MIN_VELOCITY = 0.1;

let isFirstSketch = true;

DOM.backButton.addEventListener("click", () => {
  handleBackButtonClick(DOM.backButton);
});

DOM.sketchList.innerHTML = sketches
  .map(
    (sketch, index) => `
      <button
        class="sketch-tag"
        type="button"
        data-index="${index}"
      >
        <span class="">${index + 1}</span>
        ${sketch.name}
      </button>
    `,
  )
  .join("");

DOM.sketchList.addEventListener("click", (event) => {
  const tag = event.target.closest(".sketch-tag");

  if (!tag) {
    return;
  }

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
    DOM.pdfViewer.setAttribute("src", url);
    return;
  }

  isFirstSketch = false;

  DOM.pdfViewer.classList.add("bg-[#222]");

  setTimeout(() => {
    DOM.pdfViewer.setAttribute("src", url);
  }, 1000);
});

function startScroll(direction) {
  isPointerDown = true;

  cancelAnimationFrame(scrollAnimation);

  const scroll = () => {
    if (!isPointerDown) {
      return;
    }

    scrollVelocity += direction * SCROLL_ACCELERATION;

    scrollVelocity = Math.max(
      -MAX_SCROLL_SPEED,
      Math.min(MAX_SCROLL_SPEED, scrollVelocity),
    );

    DOM.sketchTags.scrollLeft += scrollVelocity;

    scrollAnimation = requestAnimationFrame(scroll);
  };

  scrollAnimation = requestAnimationFrame(scroll);
}

function stopScroll() {
  isPointerDown = false;

  cancelAnimationFrame(scrollAnimation);

  const momentum = () => {
    DOM.sketchTags.scrollLeft += scrollVelocity;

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

DOM.leftScrollButton.addEventListener("pointerdown", (event) => {
  event.currentTarget.setPointerCapture(event.pointerId);
  startScroll(-1);
});

DOM.rightScrollButton.addEventListener("pointerdown", (event) => {
  event.currentTarget.setPointerCapture(event.pointerId);
  startScroll(1);
});

DOM.leftScrollButton.addEventListener("pointerup", stopScroll);
DOM.rightScrollButton.addEventListener("pointerup", stopScroll);

DOM.leftScrollButton.addEventListener("pointercancel", stopScroll);
DOM.rightScrollButton.addEventListener("pointercancel", stopScroll);
