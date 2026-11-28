/*
Implementation guide

to use liquid reveal on any html .element 

- add class liquid-mask 
- set pointer events none for .element
- have .element.open class with pointer events auto 

- use toggleReveal(params) to toggle the element into view [ open and close states managed automaically ]
- use openReveal() and closeReveal() for control
*/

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
        easing: (t) =>
          t * t * (t * (4 * t - 10) + 7) /* (t) => t * t * (3 - 2 * t) */,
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

export function toggleReveal(element, options) {
  liquidReveal(element, "toggle", options);
}

export function openReveal(element, options) {
  liquidReveal(element, "open", options);
}

export function closeReveal(element, options) {
  liquidReveal(element, "close", options);
}
