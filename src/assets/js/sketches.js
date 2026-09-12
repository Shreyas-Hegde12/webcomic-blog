// Sketch Page
function scrollArrows() {
  const scrollContainer = document.querySelector(".sketch-tags");
  const leftBtn = document.querySelector(".scroll-btn.left");
  const rightBtn = document.querySelector(".scroll-btn.right");

  let scrollInterval;

  function startScroll(direction) {
    stopScroll();
    scrollInterval = setInterval(() => {
      scrollContainer.scrollLeft += direction * 50;
    }, 10);
  }

  function stopScroll() {
    clearInterval(scrollInterval);
  }

  leftBtn.addEventListener("mousedown", () => startScroll(-1));
  rightBtn.addEventListener("mousedown", () => startScroll(1));

  leftBtn.addEventListener("mouseup", stopScroll);
  rightBtn.addEventListener("mouseup", stopScroll);
  leftBtn.addEventListener("mouseleave", stopScroll);
  rightBtn.addEventListener("mouseleave", stopScroll);
}

scrollArrows();
