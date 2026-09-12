// EasterPage functions

function doomScrollMobileDemo() {
  const screen = document.getElementById("screen");
  const shorts = document.getElementById("shorts");
  const overlay = document.querySelector(".overlay");
  const section = document.querySelector(".doom-section");
  const pageContent = document.querySelector(".page");
  const caller = document.querySelector(".nav-logo");

  const vid1 = document.getElementById("vid1");
  const vid2 = document.getElementById("vid2");
  const repeatVisit = false; // localStorage.getItem('doom-scroll-page-repeat-visit-status') === 'true';

  let started = false;
  let scrolled = false;

  if (repeatVisit || window.location.hash === "#reward-reveal") {
    return;
  } else {
    localStorage.setItem("doom-scroll-page-repeat-visit-status", "true");
  }

  setTimeout(() => {
    if (scrolled) return;
    shorts.scrollBy({
      top: screen.clientHeight,
      behavior: "smooth",
    });
    playnextreel();
  }, 12000);

  screen.addEventListener("click", () => {
    if (started) return;
    started = true;

    screen.classList.remove("off");
    screen.querySelector(".power-text")?.remove();

    vid1.src =
      "https://www.youtube.com/embed/UPySIokNM_I?autoplay=1&mute=0&playsinline=1&controls=0";

    vid2.src =
      "https://www.youtube.com/embed/X3tr5ax78V4?playsinline=1&controls=0";

    shorts.style.display = "block";
  });

  function playnextreel() {
    // stop first, start second
    vid1.src = vid1.src.replace("autoplay=1", "autoplay=0");
    vid2.src += "&autoplay=1";

    vid2.onload = () => {
      // 2s into second short
      setTimeout(() => {
        vid2.src = vid2.src.replace("autoplay=1", "autoplay=0");
        overlay.style.opacity = "1";

        setTimeout(() => {
          section.classList.add("fade-out");
          setTimeout(() => {
            section.remove();
            caller.style.pointerEvents = "none";
          }, 1000);
        }, 1300);
      }, 3000);
    };
  }

  shorts.addEventListener("scroll", () => {
    if (scrolled) return;

    const index = Math.round(shorts.scrollTop / shorts.clientHeight);

    if (index === 1) {
      scrolled = true;

      playnextreel();
    }
  });

  section.classList.remove("none");
}

// tab switch in easter page
function tabSwitch() {
  const tabs = document.querySelectorAll(".nav-links a[data-tab]");
  const sections = document.querySelectorAll(".tab-section");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;

      sections.forEach((sec) =>
        sec.classList.toggle("active", sec.dataset.tab === target),
      );

      tabs.forEach((t) => t.classList.toggle("active", t === tab));
    });
  });
}

// easter card create from localStroage
function createCard(index, discoveredMap) {
  const modal = document.getElementById("fullViewModal");
  const modalImg = document.getElementById("fullViewImg");
  const modalDl = document.getElementById("modalDownload");
  const closeBtn = document.querySelector(".close-btn");

  modal.onclick = (e) => {
    if (e.target === modal || e.target === closeBtn) {
      modal.style.display = "none";
    }
  };

  const card = document.createElement("div");
  card.className = "card gray-bg";
  const entry = discoveredMap.get(index);

  if (entry) {
    card.classList.add("discovered");
    const img = document.createElement("img");
    img.src = entry.img;
    img.loading = "lazy";
    img.id = `card-${index}`;
    img.style.cursor = "pointer";
    img.title = "View and Download";
    img.alt = "Click to view full size and download";

    // Replaces the direct download with a full-view modal trigger
    img.addEventListener("click", () => {
      modalImg.src = entry.img;
      modal.style.display = "flex";
      // Assigns the download logic to the modal button
      modalDl.onclick = () => download(entry.download);
    });

    card.appendChild(img);
  }
  return card;
}

const TOTAL_CARDS = 8;
const STORAGE_KEY = "easter_cards";

const grid = document.getElementById("cardsGrid");

function getDiscovered() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}
function renderCards() {
  const discovered = getDiscovered();
  const discoveredMap = new Map(discovered.map((e) => [e.index, e]));
  grid.innerHTML = "";

  for (let i = 1; i <= TOTAL_CARDS; i++) {
    const a = createCard(i, discoveredMap);
    grid.appendChild(a);
  }

  updateProgress(discovered.length);
}

tabSwitch();
renderCards();
