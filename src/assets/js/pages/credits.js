import { handleBackButtonClick, sleep } from "../utils/helpers.js";

// --- Configuration ---
const STACK_MEDIA_SOURCES = [
  "tom-jerry-sz-card",
  "this-is-fine",
  "sherlock-poster",
  "road",
  "random-die",
  "nyan-cat",
  "oh-shit",
  "mr-bean-stare",
  "monalisa-painting",
  "monalisa-brother",
  "interstellar-poster",
  "harry-potter-poster",
  "dune-poster",
  "dune-cat-sz-card",
  "dummy-piece",
  "bee-path",
  "404",
  "amelicart-sz-card",
];

// --- DOM Elements ---
const stackWrapper = document.querySelector("#stackWrapper");
const modalGrid = document.querySelector("#modalGrid");
const previewElements = document.querySelectorAll("[data-link-img]");
const modal = document.querySelector("#creditViewerModal");
const openModalBtn = document.querySelector("#openModalBtn");
const modalCloseBtn = document.querySelector("#modalCloseBtn");
const modalContentBox = document.querySelector("#modalContentBox");
const backButton = document.querySelector(".back-button");

backButton?.addEventListener("click", () => {
  handleBackButtonClick(backButton);
});

// --- UI Initialization ---

// Populate Stack Component (First 3 items)
if (stackWrapper) {
  const stackHtml = STACK_MEDIA_SOURCES.slice(0, 3)
    .map(
      (src, idx) => `
      <div class="stack-card stack-${idx + 1}">
        <img src="/media/images/${src}.webp" alt="Asset ${idx + 1}" loading="lazy" />
      </div>
    `,
    )
    .join("");
  stackWrapper.innerHTML = stackHtml;
}

// Populate Modal Bento Grid dynamically with all media sources
if (modalGrid) {
  const gridHtml = STACK_MEDIA_SOURCES.map(
    (src, idx) => `
      <div class="modal-bento-item">
        <img src="/media/images/${src}.webp" alt="Bundle item ${idx + 1}" loading="lazy" />
      </div>
    `,
  ).join("");
  modalGrid.innerHTML = gridHtml;
}

// --- Inline Preview Aspect Ratio Handler ---
if (previewElements.length > 0) {
  let styleSheet = document.querySelector("#dyn-w");
  if (!styleSheet) {
    styleSheet = document.createElement("style");
    styleSheet.id = "dyn-w";
    document.head.appendChild(styleSheet);
  }

  previewElements.forEach((el) => {
    const src = el.getAttribute("data-link-img");
    if (!src) return;

    el.style.setProperty("--preview-img", `url('${src}')`);

    const img = new Image();
    img.src = src;
    img.onload = () => {
      // Safely read the real computed height of the ::after pseudo-element, or fallback to the max value (96px) if not yet rendered
      const afterStyle = window.getComputedStyle(el, "::after");
      const computedHeight = parseFloat(afterStyle.height) || 96;

      // Calculate width based on the actual height constraint
      const calculatedWidth = (computedHeight * img.width) / img.height;

      styleSheet.sheet.insertRule(
        `[data-link-img="${src}"]::after { width: ${calculatedWidth}px !important; }`,
        styleSheet.sheet.cssRules.length,
      );
    };
  });
}

// --- Lightbox Modal ---
function toggleModal(show) {
  modal?.classList.toggle("active", show);
  document.body.style.overflow = show ? "hidden" : "";
}

openModalBtn?.addEventListener("click", () =>
  sleep(200).then(() => toggleModal(true)),
);
modalCloseBtn?.addEventListener("click", () => toggleModal(false));

modal?.addEventListener("click", (e) => {
  if (e.target === modal) toggleModal(false);
});

modalContentBox?.addEventListener("click", (e) => {
  e.stopPropagation();
});
