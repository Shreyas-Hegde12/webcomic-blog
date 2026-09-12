
// Story Page
function magnifyLens() {
  document
    .querySelector("#code-input")
    .addEventListener("touchstart", (e) => {
      e.stopPropagation();
    });

  document
    .querySelector("#code-submit")
    .addEventListener("touchstart", (e) => {
      e.stopPropagation();
      tryCode();
    });

  const image = document.querySelector(".zoom-container img");
  const lens = document.querySelector(".zoom-container > .lens");
  const lensContainer = document.querySelector(".zoom-container");
  const touchContainer = document.querySelector(".the-map");

  const cx = 1.8;
  const cy = 1.8;

  lens.style.backgroundImage = "url(" + image.getAttribute("data-src") + ")";

  // Measure once during initialization.
  lens.style.backgroundSize = `${cx * image.offsetWidth}px ${cy * image.offsetHeight}px`;

  let startPointerX = 0;
  let startPointerY = 0;

  let startLensX = 0;
  let startLensY = 0;

  // Cached dimensions.
  let containerWidth = 0;
  let containerHeight = 0;
  let lensWidth = 0;
  let lensHeight = 0;

  function updateDimensions() {
    containerWidth = lensContainer.offsetWidth;
    containerHeight = lensContainer.offsetHeight;
    lensWidth = lens.offsetWidth;
    lensHeight = lens.offsetHeight;
  }

  function startZoom(e) {
    if (
      e.target.tagName === "INPUT" ||
      e.target.tagName === "TEXTAREA" ||
      (e.touches && e.touches.length > 1)
    ) {
      return;
    }

    touchContainer.style.cursor = "grabbing";
    lensContainer.style.cursor = "grabbing";

    e.preventDefault();

    // Dimensions are read once when dragging starts.
    updateDimensions();

    if (e.touches) {
      startPointerX = e.touches[0].clientX;
      startPointerY = e.touches[0].clientY;
    } else {
      startPointerX = e.clientX;
      startPointerY = e.clientY;
    }

    startLensX =
      parseInt(lens.style.left, 10) ||
      parseInt(window.getComputedStyle(lens).left, 10) ||
      0;

    startLensY =
      parseInt(lens.style.top, 10) ||
      parseInt(window.getComputedStyle(lens).top, 10) ||
      0;

    touchContainer.addEventListener("mousemove", moveLens);
    touchContainer.addEventListener("mouseup", endZoom);

    touchContainer.addEventListener("touchmove", moveLens, { passive: false });

    touchContainer.addEventListener("touchend", endZoom);
  }

  function moveLens(e) {
    e.preventDefault();

    let currentX;
    let currentY;

    if (e.touches) {
      currentX = e.touches[0].clientX;
      currentY = e.touches[0].clientY;
    } else {
      currentX = e.clientX;
      currentY = e.clientY;
    }

    const deltaX = currentX - startPointerX;
    const deltaY = currentY - startPointerY;

    let newLensX = startLensX + deltaX;
    let newLensY = startLensY + deltaY;

    newLensX = Math.max(0, Math.min(newLensX, containerWidth - lensWidth));

    newLensY = Math.max(0, Math.min(newLensY, containerHeight - lensHeight));

    lens.style.left = `${newLensX}px`;
    lens.style.top = `${newLensY}px`;

    lens.style.backgroundPosition = `-${cx * newLensX}px -${cy * newLensY}px`;
  }

  function endZoom() {
    touchContainer.style.cursor = "grab";
    lensContainer.style.cursor = "grab";

    touchContainer.removeEventListener("mousemove", moveLens);
    touchContainer.removeEventListener("mouseup", endZoom);
    touchContainer.removeEventListener("touchmove", moveLens);
    touchContainer.removeEventListener("touchend", endZoom);
  }

  touchContainer.addEventListener("mousedown", startZoom);
  touchContainer.addEventListener("touchstart", startZoom, { passive: false });

  window.addEventListener("resize", updateDimensions);
}
