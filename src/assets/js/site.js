window.theme = window.matchMedia("(prefers-color-scheme: dark)").matches;
window.isMobile = window.innerWidth <= 650;

const CUSTOM_EMOJIS = {
  shy: {
    url: "/media/images/shy-w200.webp",
    aspectRatio: "200 / 175",
  },
  omg: {
    url: "/media/images/omg-w200.webp",
    aspectRatio: "200 / 183",
  },
  stars: {
    url: "/media/images/stars-w200.webp",
    aspectRatio: "200 / 199",
  },
  wow: {
    url: "/media/images/wow-w200.webp",
    aspectRatio: "200 / 175",
  },
  egg: {
    url: "/media/images/egg-w200.webp",
    aspectRatio: "200 / 170",
  },
  sad: {
    url: "/media/images/what-w200.webp",
    aspectRatio: "200 / 170",
  },
};

const EMOJI_REGEX = /!(shy|omg|stars|wow|egg|sad)\b/gi;

function toEmoji(container = document) {
  const elements = container.matches?.("[data-emoji]")
    ? [container]
    : container.querySelectorAll("[data-emoji]");

  for (const element of elements) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        // Ignore text inside script/style/noscript
        const parent = node.parentElement;

        if (parent && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(parent.tagName)) {
          return NodeFilter.FILTER_REJECT;
        }

        // Only process text nodes that contain an emoji token
        EMOJI_REGEX.lastIndex = 0;

        return EMOJI_REGEX.test(node.nodeValue)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      },
    });

    const textNodes = [];

    while (walker.nextNode()) {
      textNodes.push(walker.currentNode);
    }

    for (const node of textNodes) {
      EMOJI_REGEX.lastIndex = 0;

      const text = node.nodeValue;
      const fragment = document.createDocumentFragment();

      let lastIndex = 0;

      text.replace(EMOJI_REGEX, (match, name, offset) => {
        // Text before emoji
        if (offset > lastIndex) {
          fragment.append(text.slice(lastIndex, offset));
        }

        // Emoji image
        const img = document.createElement("img");

        img.src = CUSTOM_EMOJIS[name.toLowerCase()]["url"];
        img.style.aspectRatio = CUSTOM_EMOJIS[name.toLowerCase()]["url"];
        img.classList.add("settings-emoji");

        img.alt = `emoji ${name}`;
        img.draggable = false;

        fragment.append(img);

        lastIndex = offset + match.length;
      });

      // Text after last emoji
      if (lastIndex < text.length) {
        fragment.append(text.slice(lastIndex));
      }

      node.replaceWith(fragment);
    }
  }
}

toEmoji();

// Animation Liquid reveal
const revealRegistry = new WeakMap();

function liquidReveal(element, action = "toggle", options = {}) {
  const target =
    typeof element === "string" ? document.querySelector(element) : element;
  if (!target) return;

  // 1. Get or initialize internal state for this element
  let state = revealRegistry.get(target);

  if (!state) {
    state = {
      isOpen: false,
      currentRadius: 0,
      animationFrame: null,
      animationId: 0,
      config: {
        originX: 50,
        originY: 50,
        speed: 1,
        easing: (t) => t * t * (3 - 2 * t),
      },
    };

    revealRegistry.set(target, state);

    // Throttled window resize listener
    let resizeScheduled = false;
    window.addEventListener(
      "resize",
      () => {
        if (!state.isOpen || resizeScheduled) return;
        resizeScheduled = true;

        requestAnimationFrame(() => {
          const { maxRadius, originPxX, originPxY } = calculateGeometry(
            target,
            state.config.originX,
            state.config.originY,
          );
          applyStyles(target, state, maxRadius, originPxX, originPxY);
          resizeScheduled = false;
        });
      },
      { passive: true },
    );
  }

  // 2. Update runtime configuration options
  state.config = { ...state.config, ...options };

  // 3. Geometry Calculator
  function calculateGeometry(el, originX, originY) {
    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const originPxX = width * (originX / 100);
    const originPxY = height * (originY / 100);

    const distTopLeft = Math.hypot(originPxX, originPxY);
    const distTopRight = Math.hypot(width - originPxX, originPxY);
    const distBottomLeft = Math.hypot(originPxX, height - originPxY);
    const distBottomRight = Math.hypot(width - originPxX, height - originPxY);

    // Safety buffer (+10px) guarantees corner coverage on wide/high-DPI screens
    const maxRadius =
      Math.ceil(
        Math.max(distTopLeft, distTopRight, distBottomLeft, distBottomRight),
      ) + 10;

    return { originPxX, originPxY, maxRadius };
  }

  // 4. Style Applicator
  function applyStyles(el, currentState, radius, originPxX, originPxY) {
    currentState.currentRadius = radius;
    el.style.setProperty("--origin-x-px", `${originPxX}px`);
    el.style.setProperty("--origin-y-px", `${originPxY}px`);
    el.style.setProperty("--reveal-radius", `${radius}px`);
  }

  // 5. Determine Target State
  const shouldOpen = action === "toggle" ? !state.isOpen : action === "open";

  // Guard clause: avoid re-animating if already in target state (except toggle)
  if (state.isOpen === shouldOpen && action !== "toggle") return;

  state.isOpen = shouldOpen;

  // 6. Setup layout state
  target.classList.add("open");
  if (shouldOpen) {
    document.body.style.overflow = "hidden";
  }

  const { originPxX, originPxY, maxRadius } = calculateGeometry(
    target,
    state.config.originX,
    state.config.originY,
  );

  // Accessibility check for reduced motion
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (prefersReducedMotion) {
    applyStyles(
      target,
      state,
      shouldOpen ? maxRadius : 0,
      originPxX,
      originPxY,
    );
    if (!shouldOpen) {
      target.classList.remove("open");
      document.body.style.overflow = "";
    }
    return;
  }

  // 7. Animation Loop
  cancelAnimationFrame(state.animationFrame);
  const currentAnimationId = ++state.animationId;

  const startRadius = state.currentRadius;
  const targetRadius = shouldOpen ? maxRadius : 0;
  const distance = Math.abs(targetRadius - startRadius);

  const duration = Math.max(
    400,
    Math.min(850, (distance * 1.35) / state.config.speed),
  );
  const startTime = performance.now();

  function frame(now) {
    if (state.animationId !== currentAnimationId) return;

    const elapsed = now - startTime;
    let progress = Math.min(elapsed / duration, 1);
    progress = state.config.easing(progress);

    const radius = startRadius + (targetRadius - startRadius) * progress;
    applyStyles(target, state, radius, originPxX, originPxY);

    if (progress < 1) {
      state.animationFrame = requestAnimationFrame(frame);
    } else {
      applyStyles(target, state, targetRadius, originPxX, originPxY);

      if (!shouldOpen) {
        target.classList.remove("open");
        document.body.style.overflow = "";
      }
    }
  }

  state.animationFrame = requestAnimationFrame(frame);
}

/* =========================================================
   Public Utility API Functions
   ========================================================= */

function toggleReveal(element, options) {
  liquidReveal(element, "toggle", options);
}

function openReveal(element, options) {
  liquidReveal(element, "open", options);
}

function closeReveal(element, options) {
  liquidReveal(element, "close", options);
}

// hide selective items of menu based on screen aspect ratio
function updateMenuLayout() {
  const menu = document.querySelector(".menu-nav");

  if (menu?.checkVisibility()) {
    if (screen.width / screen.height > 0.64) {
      document
        .querySelectorAll(".menu-nav__socials, .menu-nav__home")
        .forEach((el) => {
          el.classList.add("hidden");
        });
    } else {
      document
        .querySelectorAll(".menu-nav__socials, .menu-nav__home")
        .forEach((el) => {
          el.classList.remove("hidden");
        });
    }
  }
}
updateMenuLayout();
window.addEventListener("resize", updateMenuLayout, { passive: true });

// Delay
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Load a script
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src = src;
    script.onload = resolve;
    script.onerror = reject;

    document.head.appendChild(script);
  });
}

// Navigate after a delay
function navigateTo(url, ms, target = "") {
  sleep(ms).then(() => {
    if (target === "_blank") {
      window.open(url, "_blank");
    } else {
      window.location.href = url;
    }
  });
}

// Apply and remove animation class
function playAnimation(applyTo, animationClass) {
  const el =
    applyTo instanceof Element ? applyTo : document.querySelector(applyTo);

  if (!el) return;

  el.classList.remove(animationClass);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.classList.add(animationClass);

      el.addEventListener(
        "animationend",
        () => {
          el.classList.remove(animationClass);
        },
        { once: true },
      );
    });
  });
}

// Copy to clipboard
function copyToClipboard(text) {
  if (text === "copyURL") text = window.location.href;
  navigator.clipboard.writeText(text);
}

// Navigate to the previous page
function navigateToPreviousPage() {
  const referrer = document.referrer;

  const sameSite =
    referrer && new URL(referrer).origin === window.location.origin;

  sleep(700).then(() => {
    if (sameSite && referrer !== window.location.href) {
      window.location.href = referrer;
    } else {
      window.location.href = "/";
    }
  });
}

function handleBackButtonClick(button) {
  navigator.vibrate?.(15);
  button.classList.remove("tooltip");
  playAnimation(button, "animate-soft-touch");
  navigateToPreviousPage();
}

// Preload an image
function preloadImage(url) {
  const link = document.createElement("link");

  link.href = url;
  link.rel = "preload";
  link.as = "image";

  document.head.appendChild(link);
}

// Download a file
async function downloadFile(resource) {
  const response = await fetch(resource);

  if (!response.ok) {
    throw new Error(`Download failed: ${response.status}`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "downloaded-file"; // important
  document.body.appendChild(link);

  link.click();

  link.remove();
  URL.revokeObjectURL(url);
}

// helper to save discovered easter eggs in local
function setDiscoveredEgg(index, imgUrl) {
  const STORAGE_KEY = "easter_cards";
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]").filter(
    (e) => e.index !== index,
  );

  stored.push({ index, img: imgUrl, download: imgUrl });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

// Search elements
const searchBar = document.querySelector(".search");
const searchInput = document.querySelector(".search-input");
const searchResults = document.querySelector(".search-results");
const searchBackground = document.querySelector(".search-background");

function openSearch() {
  document.body.classList.add("no-scroll");

  searchBar.style.display = "flex";
  searchResults.style.display = "flex";

  searchInput.focus();

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      searchBackground.classList.add("active");
    });
  });
}

function closeSearch() {
  document.body.classList.remove("no-scroll");

  searchBar.style.display = "none";
  searchResults.style.display = "none";

  searchBackground.classList.remove("active");
}

let searchData = [];
let isSearchDataLoaded = false;

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "of",
  "in",
  "for",
  "to",
  "and",
  "is",
  "on",
  "with",
]);

const SEARCH_NORMALIZE_REGEX = /[^a-z\s]/g;

/**
 * Normalize text once so it doesn't have to be
 * processed repeatedly during every search.
 */
function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(SEARCH_NORMALIZE_REGEX, "")
    .trim();
}

/**
 * Load and preprocess search data.
 */
async function loadSearchData() {
  if (isSearchDataLoaded) {
    return;
  }

  try {
    const response = await fetch("/search.json");

    if (!response.ok) {
      throw new Error(`Failed to load search.json: ${response.status}`);
    }

    const data = await response.json();

    searchData = data.map((item) => {
      const title = String(item.title || "");

      const titleWords = normalizeText(title).split(/\s+/).filter(Boolean);

      const tags = Array.isArray(item.tags)
        ? item.tags
            .filter((tag) => typeof tag === "string" && tag.trim())
            .map((tag) => ({
              original: tag.trim(),
              normalized: normalizeText(tag),
            }))
        : [];

      return {
        item,
        title,
        titleWords,
        tags,
      };
    });

    isSearchDataLoaded = true;

    console.log("Search file loaded");
  } catch (error) {
    console.error("Error loading search.json:", error);
  }
}

/**
 * Calculate how well a search word matches a target word.
 */
function getMatchScore(searchWord, targetWord) {
  if (!searchWord || !targetWord) {
    return 0;
  }

  if (targetWord === searchWord) {
    return 1;
  }

  if (targetWord.startsWith(searchWord)) {
    return 0.8;
  }

  return 0;
}

/**
 * Search through the preprocessed data.
 */
function runSearch() {
  const query = normalizeText(searchInput.value);

  searchResults.innerHTML = "";

  if (query.length < 2) {
    searchResults.style.width = "0%";
    return;
  }

  let searchWords = query.split(/\s+/).filter((word) => !STOP_WORDS.has(word));

  // If every word was a stop word, use the original words.
  if (searchWords.length === 0) {
    searchWords = query.split(/\s+/);
  }

  const results = [];

  for (const entry of searchData) {
    let totalScore = 0;
    let bestMatchedTag = null;
    let highestTagScore = 0;
    let matchedTitle = false;

    for (const searchWord of searchWords) {
      let bestWordScore = 0;
      let wordMatchedTitle = false;

      // Search title
      for (const titleWord of entry.titleWords) {
        const score = getMatchScore(searchWord, titleWord) * 1.2;

        if (score > bestWordScore) {
          bestWordScore = score;
          wordMatchedTitle = true;
        }
      }

      // Search tags
      for (const tag of entry.tags) {
        let tagScore = 0;

        if (tag.normalized === searchWord) {
          tagScore = 1;
        } else if (tag.normalized.startsWith(searchWord)) {
          tagScore = 0.8;
        }

        if (tagScore > bestWordScore) {
          bestWordScore = tagScore;
          wordMatchedTitle = false;
        }

        if (tagScore > highestTagScore) {
          highestTagScore = tagScore;
          bestMatchedTag = tag.original;
        }
      }

      totalScore += bestWordScore;

      if (wordMatchedTitle) {
        matchedTitle = true;
      }
    }

    if (totalScore === 0) {
      continue;
    }

    results.push({
      ...entry.item,
      title: entry.title,
      matchScore: totalScore,
      matchedTag: matchedTitle ? null : bestMatchedTag,
    });
  }

  results.sort((a, b) => b.matchScore - a.matchScore);

  showSearchResults(results);
}

/**
 * Debounce utility.
 */
function debounce(callback, delay = 300) {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}

const searchQuery = debounce(async () => {
  if (!isSearchDataLoaded) {
    await loadSearchData();
  }

  runSearch();
}, 300);

function showSearchResults(searchResults) {
  const resultsDiv = document.querySelector(".search-results");
  resultsDiv.style.width = "100%";

  if (!searchResults || searchResults.length === 0) {
    resultsDiv.style.minHeight = "125px";
    resultsDiv.style.justifyContent = "center";
    resultsDiv.style.alignItems = "center";
    resultsDiv.innerHTML = `
			<p style='font-family: "Open Sans", sans-serif; text-align: center; width: 100%; margin: 0;' data-emoji> !omg  &nbsp; No comics found. </p>
		`;
    toEmoji(resultsDiv);
    return;
  }

  resultsDiv.innerHTML = "";
  resultsDiv.style.minHeight = "";
  resultsDiv.style.justifyContent = "";
  resultsDiv.style.alignItems = "";

  searchResults.forEach((result) => {
    const title = result.title;
    const link = result.url;
    const thumbnail = result.thumbnail;

    const matchedTagHTML = result.matchedTag
      ? `<p class="matched-tag" style="font-size: min(3.5vw,18px); opacity:0.8;"># ${result.matchedTag}</p>`
      : "";

    const comicHTML = `
			<a class="search-result flex justify-start items-center"
				href="${link}"
			>
				<div class="search-result__thumbnail">
          <img
            src="${thumbnail}"
            alt="${title}" />
        </div>

				<div class="search-result__details flex flex-col justify-center items-start">
					<p class="title" style="width: 80%; font-size: min(5vw, 28px);">${title}</p>
					${matchedTagHTML}
				</div>
			</a>
		`;

    resultsDiv.insertAdjacentHTML("beforeend", comicHTML);
  });

  resultsDiv.addEventListener("click", (event) => {
    const searchResult = event.target.closest(".search-result");

    if (!searchResult) return;
    event.preventDefault();

    const link = searchResult.getAttribute("href");

    playAnimation(searchResult, "animate-soft-touch");
    navigateTo(link, 1100);
  });
}

document.querySelectorAll("[data-action]").forEach((element) => {
  const action = element.dataset.action;

  switch (action) {
    case "search-input":
      element.addEventListener("input", searchQuery);
      break;

    case "nav-home":
      element.addEventListener("click", () => {
        window.location.href = "/#comics";
      });
      break;

    case "open-search":
      element.addEventListener("click", openSearch);
      break;

    case "close-search":
      element.addEventListener("click", closeSearch);
      break;

    case "toggle-mobile-menu":
      element.addEventListener("click", () => {
        toggleReveal(".menu-nav", { originX: 50, originY: 90 });
      });
      break;

    case "close-menu":
      element.addEventListener("click", () => {
        closeReveal(".menu-nav");
      });
      break;

    case "menu-home":
      element.addEventListener("click", () => {
        if (window.location.pathname === "/") {
          toggleReveal(".menu-nav", { originX: 50, originY: 90 });
        } else {
          window.location.href = "/#comics";
        }
      });
      break;
  }
});

document.querySelectorAll("[data-social-navigation]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    const url = link.dataset.socialNavigation;

    navigateTo(url, 600, "_blank");
  });
});
