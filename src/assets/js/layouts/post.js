import { navigateTo, playAnimation } from "../utils/helpers.js";

// Random Comic data
const comicLinksElement = document.querySelector("#comic-links-data");
let comicLinks = comicLinksElement
  ? JSON.parse(comicLinksElement.textContent)
  : [];

comicLinks = comicLinks.filter((link) => link !== window.location.pathname);

const isMobile = window.innerWidth <= 768;
let disqusLoaded = false;

function random() {
  if (comicLinks.length === 0) return null;
  return comicLinks[Math.floor(Math.random() * comicLinks.length)];
}

function setupKeyboardNavigation() {
  if (isMobile) return;

  const prevLink = document.querySelector("#prev-comic-link");
  const nextLink = document.querySelector("#next-comic-link");

  document.addEventListener("keydown", (event) => {
    const currentPath = window.location.pathname;

    if (
      event.key === "ArrowLeft" &&
      prevLink &&
      prevLink.pathname !== currentPath
    ) {
      window.location.href = prevLink.href;
      return;
    }

    if (
      event.key === "ArrowRight" &&
      nextLink &&
      nextLink.pathname !== currentPath
    ) {
      window.location.href = nextLink.href;
    }
  });
}

function loadDisqus() {
  const disqusLoader = document.querySelector(".loading-cat");

  if (disqusLoaded) {
    disqusLoader?.classList.add("hidden");
    return;
  }

  const disqusThread = document.querySelector("#disqus_thread");
  if (!disqusThread) return;

  window.disqus_config = function () {
    this.callbacks.onReady = [
      function () {
        disqusLoader?.classList.add("hidden");
      },
    ];
  };

  const disqusScript = document.createElement("script");
  disqusScript.src = "https://shortcomix.disqus.com/embed.js";
  disqusScript.dataset.timestamp = Date.now().toString();
  disqusScript.async = true;

  document.body.appendChild(disqusScript);
  disqusLoaded = true;
}

function toggleCommentsSection() {
  const commentsSection = document.querySelector("#comments");
  if (!commentsSection) return;

  const commentsButtonText = document.querySelector(".toggle-comments p");
  const disqusLoader = document.querySelector(".loading-cat-video");
  const isOpen = !commentsSection.classList.contains("hidden");

  if (commentsButtonText) {
    commentsButtonText.textContent = isOpen ? "Show Comments" : "Hide Comments";
  }

  commentsSection.classList.toggle("hidden", isOpen);

  if (isOpen) return;

  if (!disqusLoaded) {
    disqusLoader?.classList.remove("hidden");
  }

  window.scrollBy({
    top: 300,
    left: 0,
    behavior: "smooth",
  });

  loadDisqus();
}

function bindNavigationEvents() {
  const prevLink = document.querySelector("#prev-comic-link");
  const nextLink = document.querySelector("#next-comic-link");
  const randomButton = document.querySelector(".nav-button--random");
  const commentsButton = document.querySelector(".toggle-comments");

  prevLink?.addEventListener("click", () => {
    playAnimation(".nav-button--prev", "animate-arrow-left");
  });

  nextLink?.addEventListener("click", () => {
    playAnimation(".nav-button--next", "animate-arrow-right");
  });

  randomButton?.addEventListener("click", () => {
    const url = random();
    if (!url) return;

    if ("vibrate" in navigator) {
      navigator.vibrate([2, 200, 2]); /* [5, 70, 5, 40, 2, 80, 4] */
    }
    playAnimation(".nav-button--random", "animate-shake", 900);
    navigateTo(url, 1000);
  });

  commentsButton?.addEventListener("click", toggleCommentsSection);
}

// Top-level module execution
bindNavigationEvents();
setupKeyboardNavigation();
