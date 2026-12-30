export function createMagnifier({
  source,
  area,
  interaction,
  zoom = 1.8,
  lens: lensOptions = {},
} = {}) {
  if (!source) {
    throw new Error("createMagnifier: source is required");
  }

  if (!area) {
    throw new Error("createMagnifier: area is required");
  }

  function resolveElement(value, name) {
    const element =
      typeof value === "string" ? document.querySelector(value) : value;

    if (!element) {
      throw new Error(`createMagnifier: ${name} element not found`);
    }

    return element;
  }

  const imageContainer = resolveElement(area, "area");

  const touchContainer = interaction
    ? resolveElement(interaction, "interaction")
    : imageContainer;

  const {
    size = "40%",
    posX = "50%",
    posY = "50%",
    outside = "transparent",
  } = lensOptions;

  /*
   * --------------------------------------------------
   * Create lens
   * --------------------------------------------------
   */

  const lens = document.createElement("div");

  lens.className = "lens";

  imageContainer.appendChild(lens);

  /*
   * The lens coordinates belong to the image container.
   */
  const originalPosition = imageContainer.style.position;

  if (getComputedStyle(imageContainer).position === "static") {
    imageContainer.style.position = "relative";
  }

  /*
   * --------------------------------------------------
   * Lens styling
   * --------------------------------------------------
   */

  lens.style.position = "absolute";

  lens.style.width = typeof size === "number" ? `${size}px` : size;

  lens.style.height = "auto";
  lens.style.aspectRatio = "1 / 1";

  lens.style.backgroundColor = outside;
  lens.style.backgroundImage = `url("${source}")`;
  lens.style.backgroundRepeat = "no-repeat";

  lens.style.boxSizing = "border-box";
  lens.style.touchAction = "none";

  /*
   * --------------------------------------------------
   * Dimensions
   * --------------------------------------------------
   */

  let containerWidth = 0;
  let containerHeight = 0;

  let lensWidth = 0;
  let lensHeight = 0;

  let imageWidth = 0;
  let imageHeight = 0;

  function updateDimensions() {
    containerWidth = imageContainer.offsetWidth;

    containerHeight = imageContainer.offsetHeight;

    lensWidth = lens.offsetWidth;

    lensHeight = lens.offsetHeight;

    /*
     * Keep using the actual image dimensions,
     * just like your old implementation.
     */
    const image = imageContainer.querySelector("img");

    imageWidth = image ? image.offsetWidth : containerWidth;

    imageHeight = image ? image.offsetHeight : containerHeight;

    lens.style.backgroundSize =
      `${imageWidth * zoom}px ` + `${imageHeight * zoom}px`;
  }

  /*
   * --------------------------------------------------
   * Helpers
   * --------------------------------------------------
   */

  function clamp(value, min, max) {
    return Math.max(min, Math.min(value, max));
  }

  function parsePosition(value, dimension) {
    if (typeof value === "number") {
      return value;
    }

    if (typeof value === "string" && value.trim().endsWith("%")) {
      return (parseFloat(value) / 100) * dimension;
    }

    const parsed = parseFloat(value);

    return Number.isFinite(parsed) ? parsed : 0;
  }

  /*
   * --------------------------------------------------
   * Lens bounds
   *
   * The CENTER of the lens is allowed to reach
   * every edge of the image container.
   *
   * Therefore the physical lens extends half its
   * size outside the container at the edges.
   * --------------------------------------------------
   */

  function getLensBounds() {
    return {
      minX: -lensWidth / 2,
      maxX: containerWidth - lensWidth / 2,

      minY: -lensHeight / 2,
      maxY: containerHeight - lensHeight / 2,
    };
  }

  /*
   * --------------------------------------------------
   * Magnifier positioning
   *
   * This is the important part.
   *
   * lensX / lensY are the lens LEFT/TOP coordinates.
   *
   * The source point is the point underneath the
   * CENTER of the lens.
   *
   * Zoom is applied around that source point.
   * --------------------------------------------------
   */

  function getBackgroundPosition(lensX, lensY) {
    const centerX = lensWidth / 2;

    const centerY = lensHeight / 2;

    /*
     * Original-image coordinate underneath
     * the lens center.
     */
    const sourceX = lensX + centerX;

    const sourceY = lensY + centerY;

    /*
     * Put that source coordinate exactly underneath
     * the center of the lens after magnification.
     */
    return {
      x: centerX - sourceX * zoom,

      y: centerY - sourceY * zoom,
    };
  }

  /*
   * --------------------------------------------------
   * Set lens position
   * --------------------------------------------------
   */

  function setLensPosition(x, y) {
    const bounds = getLensBounds();

    const finalX = clamp(x, bounds.minX, bounds.maxX);

    const finalY = clamp(y, bounds.minY, bounds.maxY);

    lens.style.left = `${finalX}px`;

    lens.style.top = `${finalY}px`;

    const background = getBackgroundPosition(finalX, finalY);

    lens.style.backgroundPosition = `${background.x}px ` + `${background.y}px`;
  }

  /*
   * --------------------------------------------------
   * Initial position
   * --------------------------------------------------
   */

  function getInitialPosition() {
    return {
      x: parsePosition(posX, containerWidth),

      y: parsePosition(posY, containerHeight),
    };
  }

  /*
   * --------------------------------------------------
   * Elements that should NOT start magnification
   * --------------------------------------------------
   */

  const ignoredSelector = [
    "input",
    "textarea",
    "button",
    "select",
    "option",
    "a",
    "[contenteditable]",
    "[data-magnifier-ignore]",
  ].join(",");

  /*
   * --------------------------------------------------
   * Pointer interaction
   * --------------------------------------------------
   */

  let startPointerX = 0;
  let startPointerY = 0;

  let startLensX = 0;
  let startLensY = 0;

  function start(event) {
    /*
     * Only primary mouse button.
     */
    if (event.button !== undefined && event.button !== 0) {
      return;
    }

    /*
     * Don't steal interaction from form controls,
     * links, editable elements, etc.
     */
    const target = event.target instanceof Element ? event.target : null;

    if (target?.closest(ignoredSelector)) {
      return;
    }

    event.preventDefault();

    updateDimensions();

    startPointerX = event.clientX;

    startPointerY = event.clientY;

    startLensX = parseFloat(lens.style.left) || 0;

    startLensY = parseFloat(lens.style.top) || 0;

    // touchContainer.style.cursor = "grabbing";

    document.body.style.cursor = "grabbing";

    touchContainer.setPointerCapture?.(event.pointerId);

    touchContainer.addEventListener("pointermove", move);

    touchContainer.addEventListener("pointerup", end);

    touchContainer.addEventListener("pointercancel", end);
  }

  function move(event) {
    event.preventDefault();

    const deltaX = event.clientX - startPointerX;

    const deltaY = event.clientY - startPointerY;

    setLensPosition(startLensX + deltaX, startLensY + deltaY);
  }

  function end(event) {
    // touchContainer.style.cursor = "grab";

    document.body.style.cursor = "default";

    touchContainer.releasePointerCapture?.(event.pointerId);

    touchContainer.removeEventListener("pointermove", move);

    touchContainer.removeEventListener("pointerup", end);

    touchContainer.removeEventListener("pointercancel", end);
  }

  /*
   * --------------------------------------------------
   * Setup
   * --------------------------------------------------
   */

  // touchContainer.style.cursor = "grab";
  lens.style.cursor = "grab";

  /*
   * Important for touch dragging.
   */
  // touchContainer.style.touchAction = "none";

  lens.addEventListener("pointerdown", start);

  window.addEventListener("resize", updateDimensions);

  /*
   * Wait until the lens has its actual size.
   */
  requestAnimationFrame(() => {
    updateDimensions();

    const initial = getInitialPosition();

    setLensPosition(initial.x, initial.y);
  });

  /*
   * --------------------------------------------------
   * Public API
   * --------------------------------------------------
   */

  return {
    lens,

    refresh() {
      updateDimensions();

      const x = parseFloat(lens.style.left) || 0;

      const y = parseFloat(lens.style.top) || 0;

      setLensPosition(x, y);
    },

    destroy() {
      touchContainer.removeEventListener("pointerdown", start);

      touchContainer.removeEventListener("pointermove", move);

      touchContainer.removeEventListener("pointerup", end);

      touchContainer.removeEventListener("pointercancel", end);

      window.removeEventListener("resize", updateDimensions);

      lens.remove();

      if (
        originalPosition === "" &&
        imageContainer.style.position === "relative"
      ) {
        imageContainer.style.position = "";
      }

      // touchContainer.style.cursor = "";
      touchContainer.style.touchAction = "";
    },
  };
}
