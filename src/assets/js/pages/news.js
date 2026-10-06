import { handleBackButtonClick } from "../utils/helpers.js";

const backButton = document.querySelector(".news-back-button");
const header = document.querySelector(".news-header");
const topTracker = document.querySelector(".top-tracker");
const instagramBlocks = document.querySelectorAll(".instagram-embed");

backButton?.addEventListener("click", () => {
  handleBackButtonClick(backButton);
});

if (header && topTracker) {
  new IntersectionObserver(([entry]) => {
    header.classList.toggle("scrolled", !entry.isIntersecting);
  }).observe(topTracker);
}

let instagramScript;

const loadInstagram = () =>
  (instagramScript ||= new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;

    document.body.appendChild(script);
  }));

const loadEmbed = (block) => {
  if (block.dataset.loaded) return;

  block.dataset.loaded = "true";

  const embed = document.createElement("blockquote");

  embed.className = "instagram-media";
  embed.dataset.instgrmPermalink = block.dataset.instagramUrl;
  embed.dataset.instgrmVersion = "14";

  block.appendChild(embed);

  loadInstagram()
    .then(() => {
      window.instgrm?.Embeds?.process();

      const check = setInterval(() => {
        if (embed.querySelector("iframe")) {
          clearInterval(check);
          block.querySelector(".instagram-placeholder")?.remove();
        }
      }, 100);

      setTimeout(() => clearInterval(check), 10000);
    })
    .catch(() => {
      delete block.dataset.loaded;
    });
};

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        observer.unobserve(entry.target);
        loadEmbed(entry.target);
      });
    },
    { rootMargin: "100px 0px" },
  );

  instagramBlocks.forEach((block) => observer.observe(block));
} else {
  const check = () => {
    instagramBlocks.forEach((block) => {
      if (
        !block.dataset.loaded &&
        block.getBoundingClientRect().top < innerHeight + 100
      ) {
        loadEmbed(block);
      }
    });
  };

  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);
  check();
}
