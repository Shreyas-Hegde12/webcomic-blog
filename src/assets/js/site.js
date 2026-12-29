import {
  handleBackButtonClick,
  playAnimation,
  navigateTo,
  copyToClipboard,
} from "./utils/helpers.js";
import { playAnimation, navigateTo, copyToClipboard } from "./utils/helpers.js";
import { toggleReveal, closeReveal } from "./utils/liquid-reveal-effect.js";

export const CUSTOM_EMOJIS = {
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
        img.style.aspectRatio =
          CUSTOM_EMOJIS[name.toLowerCase()]["aspectRatio"];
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

// hide selective items of menu based on screen aspect ratio
function updateMenuLayout() {
  const menu = document.querySelector(".menu-nav");

  if (menu?.checkVisibility()) {
    if (screen.width >= 1024) return;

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

/* -------------------------------------------------------------------------- */
/* Scroll & Menu Effects                                                      */
/* -------------------------------------------------------------------------- */

const COFFEE_CUP_HIDE_THRESHOLD = 0.7;
const state = {
  scrollAnimationFrame: null,
};

// Coffee Cup Menu
const coffeeCup = document.querySelector(".coffee-cup-menu");
coffeeCup?.addEventListener("click", () => {
  toggleReveal(".menu-nav", { originX: 90, originY: 82 });
  playAnimation(coffeeCup, "animate-soft-touch");
});

function updateScrollUi() {
  if (state.scrollAnimationFrame) return;

  state.scrollAnimationFrame = requestAnimationFrame(() => {
    state.scrollAnimationFrame = null;

    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress =
      scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

    const coffeeCup = document.querySelector(".coffee-cup-menu");
    if (coffeeCup) {
      const shouldHide = scrollProgress > COFFEE_CUP_HIDE_THRESHOLD;
      coffeeCup.style.opacity = shouldHide ? "0" : "1";
      coffeeCup.style.pointerEvents = shouldHide ? "none" : "auto";
    }
  });
}
window.addEventListener("scroll", updateScrollUi, { passive: true });

// Search elements
const searchBar = document.querySelector(".search");
const searchInput = document.querySelector(".search-input");
const searchResults = document.querySelector(".search-results");
const searchBackground = document.querySelector(".search-background");

function openSearch() {
  document.body.classList.add("no-scroll");

  toggleReveal(".search", { originX: 50, originY: 50, speed: 0.5 });

  searchResults.style.display = "flex";

  requestAnimationFrame(() => {
    searchBackground.classList.add("active");
    setTimeout(() => {
      searchInput.focus();
    }, 400);
  });
}

function closeSearch() {
  document.body.classList.remove("no-scroll");

  closeReveal(".search", { originX: 50, originY: 50, speed: 0.5 });

  searchResults.style.display = "none";

  requestAnimationFrame(() => {
    searchBackground.classList.remove("active");
  });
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
			<a href="/404" style="color: var(--color-text-primary);"> 
        <p style='font-family: "Open Sans", sans-serif; text-align: center; width: 100%; margin: 0;' data-emoji>
         !omg  &nbsp; No comics found. 
        </p>
      </a>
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
      ? `<p class="matched-tag" style="font-size: min(3.5vw,18px); opacity:0.6;">${result.matchedTag}</p>`
      : "";

    const comicHTML = `
			<a class="search-result flex justify-start items-center"
				href="${link}"
        data-navigation-delay="800"
			>
				<div class="search-result__thumbnail">
          <img
            src="${thumbnail}"
            alt="${title}" 
            draggable="false"
            />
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

    const resultThumbnail = searchResult.querySelector(
      ".search-result__thumbnail",
    );

    if (!resultThumbnail) return;

    playAnimation(resultThumbnail, "animate-soft-touch");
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
        window.location.href = "/";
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
        toggleReveal(".menu-nav", { originX: 50, originY: 85 }); // y - 90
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
          toggleReveal(".menu-nav");
        } else {
          window.location.href = "/";
        }
      });
      break;
  }
});

const backButton = document.querySelector(".back-button");

backButton?.addEventListener("click", () => {
  handleBackButtonClick(backButton);
});

document.body.addEventListener("click", (event) => {
  const link = event.target.closest("[data-navigation-delay]");
  if (!link) return;

  event.preventDefault();

  const url = link.getAttribute("href") || link.dataset.navigation || "/";
  const target = link.getAttribute("target");

  let delay = Number(link.dataset.navigationDelay);

  if (screen.width < 768) delay += Number(link.dataset.add || 0);

  navigateTo(url, delay, target);
});

document.body.addEventListener(
  "click",
  (event) => {
    const element = event.target.closest("[data-clipboard-copy]");
    if (!element) return;

    // Prevent both default navigation AND mailto protocol triggering
    event.preventDefault();
    event.stopPropagation();

    const text = element.dataset.clipboardCopy || " ";
    copyToClipboard(text);

    element.setAttribute("data-tooltip", "Copied!");
    element.setAttribute("data-top", "");

    clearTimeout(element._tooltipTimeout);
    // element._tooltipTimeout = setTimeout(() => {
    //   element.setAttribute("data-tooltip", "Click to copy");
    // }, 2000);
  },
  true, // <-- Setting capture to true intercepts before default protocol handling
);

document.getElementById("year").textContent = new Date().getFullYear();
