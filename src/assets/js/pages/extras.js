import { downloadFile, handleBackButtonClick } from "../utils/helpers.js";

const TOTAL_CARDS = 8;
const STORAGE_KEY = "easter_cards";

function updateProgress(count) {
  const percent = (count / TOTAL_CARDS) * 100;
  const progressFill = document.querySelector("#progress-fill");
  const progressText = document.querySelector("#progress-text");

  if (progressFill) progressFill.style.width = `${percent}%`;
  if (progressText)
    progressText.textContent = `${count} of ${TOTAL_CARDS} discovered`;
}

function tabSwitch() {
  const tabs = document.querySelectorAll(".nav-links a[data-tab]");
  const sections = document.querySelectorAll(".tab-section");

  tabs.forEach((tab) => {
    tab.addEventListener("click", (event) => {
      event.preventDefault();

      const { tab: target } = tab.dataset;

      sections.forEach((section) => {
        section.classList.toggle("active", section.dataset.tab === target);
      });

      tabs.forEach((currentTab) => {
        currentTab.classList.toggle("active", currentTab === tab);
      });
    });
  });
}

function createCard(index, discoveredMap) {
  const modal = document.querySelector("#full-view-modal");
  const modalImage = document.querySelector("#full-view-img");
  const modalDownload = document.querySelector("#modal-download");
  const closeButton = document.querySelector(".close-button");

  const card = document.createElement("div");
  card.classList.add("card", "bg-(--color-bg-surface)");

  const entry = discoveredMap.get(index);

  if (!entry) {
    return card;
  }

  card.classList.add("discovered");

  const image = document.createElement("img");

  image.src = entry.img;
  image.loading = "lazy";
  image.id = `card-${index}`;

  image.classList.add("cursor-pointer");

  image.title = "View and Download";
  image.alt = "Click to view full size and download";

  image.addEventListener("click", () => {
    if (modalImage) modalImage.src = entry.img;
    if (modal) modal.style.display = "flex";

    if (modalDownload) {
      modalDownload.onclick = () => {
        downloadFile(entry.download);
      };
    }
  });

  if (modal) {
    modal.onclick = (event) => {
      if (event.target === modal || event.target === closeButton) {
        modal.style.display = "none";
      }
    };
  }

  card.appendChild(image);

  return card;
}

function getDiscovered() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function renderCards() {
  const grid = document.querySelector(".cards-grid");
  if (!grid) return;

  const discovered = getDiscovered();
  const discoveredMap = new Map(
    discovered.map((entry) => [entry.index, entry]),
  );

  grid.innerHTML = "";

  for (let index = 1; index <= TOTAL_CARDS; index += 1) {
    const card = createCard(index, discoveredMap);
    grid.appendChild(card);
  }

  updateProgress(discovered.length);
}

function initializeBackButton() {
  const backButton = document.querySelector(".back-button");
  if (backButton) {
    backButton.addEventListener("click", () => {
      handleBackButtonClick(backButton);
    });
  }
}

function initializeHintOverlay() {
  const hintOverlay = document.querySelector(".hint-overlay");
  if (hintOverlay) {
    hintOverlay.addEventListener("click", () => {
      hintOverlay.classList.add("opacity-0");
    });
  }
}

initializeBackButton();
initializeHintOverlay();
tabSwitch();
renderCards();
