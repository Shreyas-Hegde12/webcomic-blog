import { playAnimation } from "../utils/helpers.js";

const contentContainer = document.querySelector(".content");

contentContainer.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !contentContainer.contains(link)) return;

  event.preventDefault();

  const img = link.querySelector("img");

  playAnimation(img, "animate-soft-touch");
});
