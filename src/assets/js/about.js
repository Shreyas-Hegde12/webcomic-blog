/* =========================================================
   PORTFOLIO RECONSTRUCTION
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* =======================================================
     DOM
     ======================================================= */
  const touchArea = document.querySelector("#gallery");
  const gallery = document.querySelector("#gallery");
  const dynamicText = document.querySelector("#dynamic-text");
  const stickersContainer = document.querySelector("#stickers-container");
  const ropeContainer = document.querySelector(".rope-animation-container");

  /* =======================================================
     SAFETY
     ======================================================= */

  if (!gallery || !dynamicText || !stickersContainer) {
    console.warn(
      "Portfolio initialization failed: required elements are missing.",
    );

    return;
  }

  /* =======================================================
     STATE DATA
     ======================================================= */

  const states = [
    {
      text: " Hi, I am Shreyas / And I don't play guitar",
      stickers: [
        {
          src: "/media/images/star.svg",

          top: "45%",
          left: "7%",

          size: "min(6vw, 65px)",

          animation: "float",
          filter: "squigglevision",
          hide: ["mobile"],
        },
        {
          src: "/media/images/pixel-heart.svg",

          top: "50%",
          left: "15%",

          size: "90px",

          animation: "spring",
          filter: "squigglevision",
          hide: ["mobile", "tablet", "desktop"],
        },
        {
          src: "/media/images/pencil.svg",

          top: "10%",
          left: "80%",

          size: "min(10vw, 100px)",

          animation: "spring",
          filter: "squigglevision",
          hide: ["mobile"],
        },
      ],
    },

    {
      text: "And I ❤️ Cartoons",

      stickers: [
        {
          src: "/media/images/stickers/tom-face.webp",

          top: "4%",
          left: "5%",

          size: "clamp(75px, 7.5vw, 100px)",

          animation: "float",

          audio: "/media/music/sfx/tom-gulp.mp3",
        },

        {
          src: "/media/images/stickers/jerry-popcorn.webp",

          top: "15%",
          left: "18%",

          size: "clamp(70px, 8vw, 130px)",

          animation: "hover",

          audio: "/media/music/sfx/popcorn-sfx.mp3",
          hide: ["tablet"],
        },

        {
          src: "/media/images/stickers/smiling-jerry-book.webp",

          top: "40%",
          left: "8%",

          size: "clamp(70px, 7vw, 95px)",

          animation: "spring",

          audio: "/media/music/sfx/tom-ahaaa.mp3",
        },

        {
          src: "/media/images/stickers/surprised-jerry.webp",

          top: "20%",
          left: "85%",

          size: "clamp(85px, 10vw, 105px)",

          animation: "spin",

          audio: "/media/music/sfx/tom-jerry-theme.mp3",
          hide: ["mobile"],
        },
      ],
      collectorBox: [
        {
          name: "Shinchan",
          url: "/media/images/stickers/shinchan-1.webp",
        },
        {
          name: "Shinchan",
          url: "/media/images/stickers/shinchan-2.webp",
        },
        {
          name: "Shinchan",
          url: "/media/images/stickers/shinchan-3.webp",
        },
        {
          name: "Courage",
          url: "/media/images/stickers/courage-dog-1.webp",
        },
        {
          name: "Courage",
          url: "/media/images/stickers/courage-dog-2.webp",
        },
        {
          name: "Courage",
          url: "/media/images/stickers/courage-dog-3.webp",
        },
        {
          name: "We Bare Bears",
          url: "/media/images/stickers/webarebears.webp",
        },
      ],
    },

    {
      text: "My All Time Favs",

      stickers: [
        {
          src: "/media/images/harry-potter-poster.webp",

          top: "5%",
          left: "3%",

          size: "min(13vw, 150px)",

          animation: "float",

          audio: "/media/music/harry-potter-theme.mp3",
        },

        {
          src: "/media/images/dune-poster.webp",

          top: "10%",
          left: "18%",

          size: "min(13vw, 150px)",

          animation: "hover",

          audio: "/media/music/dune-theme.mp3",
          hide: ["tablet"],
        },
        {
          src: "/media/images/sherlock-poster.webp",

          top: "40%",
          left: "7%",

          size: "min(13vw, 140px)",

          animation: "hover",

          audio: "/media/music/sherlock-theme.mp3",
          minViewport: 768,
        },

        {
          src: "/media/images/interstellar-poster.webp",

          top: "5%",
          left: "80%",

          size: "min(12vw, 130px)",

          animation: "spring",

          audio: "/media/music/interstellar-theme.mp3",
        },
      ],
      collectorBox: [
        {
          name: "Snape",
          url: "/media/images/stickers/snape.webp",
        },
        {
          name: "Pavitr",
          url: "/media/images/stickers/pavitr.webp",
        },
        {
          name: "Paul Atreides",
          url: "/media/images/stickers/paul-dune-cat.webp",
        },
        {
          name: "Fremen Dune",
          url: "/media/images/stickers/fremen-dune.webp",
        },
      ],
    },
  ];

  let currentStateIndex = 0;

  let audioUnlocked = false;

  let isTransitionLocked = false;

  /* =======================================================
     AUDIO UNLOCK
     ======================================================= */

  document.addEventListener(
    "click",
    () => {
      if (audioUnlocked) {
        return;
      }

      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;

        if (AudioContext) {
          const context = new AudioContext();

          if (context.state === "suspended") {
            context.resume();
          }
        }

        audioUnlocked = true;
      } catch (error) {
        console.warn("Audio unlock failed:", error);

        /*
          Even if AudioContext isn't available,
          normal HTMLAudioElement playback can
          still be attempted after user interaction.
        */

        audioUnlocked = true;
      }
    },
    {
      once: true,
    },
  );

  /* =======================================================
     TEXT — SLING LETTERS
     ======================================================= */

  function renderSlingText(text, animate = true) {
    dynamicText.innerHTML = "";

    const fragment = document.createDocumentFragment();

    text.split("").forEach((character, index) => {
      if (character === "/") {
        const br = document.createElement("br");
        fragment.appendChild(br);
        return;
      }

      const span = document.createElement("span");

      span.classList.add("sling-letter");

      span.textContent = character === " " ? "\u00A0" : character;

      if (!animate) {
        span.style.transition = "none";
      } else {
        span.style.transitionDelay = `${index * 0.03}s`;
      }

      fragment.appendChild(span);
    });

    dynamicText.appendChild(fragment);

    const letters = dynamicText.querySelectorAll(".sling-letter");

    if (!animate) {
      letters.forEach((span) => {
        span.classList.add("visible");

        /*
            Force synchronous layout while
            transition is disabled.
          */
        void span.offsetWidth;

        span.style.transition = "";
      });

      return;
    }

    /*
      Use a single animation frame after
      the complete text has been inserted.
    */

    requestAnimationFrame(() => {
      letters.forEach((span) => {
        span.classList.add("visible");
      });
    });
  }

  /* =======================================================
     STICKER AUDIO
     ======================================================= */

  function attachStickerAudio(wrapper, audioUrl) {
    if (!audioUrl) {
      return;
    }

    const audio = new Audio(audioUrl);

    audio.preload = "auto";

    wrapper.addEventListener("mouseenter", () => {
      if (!audioUnlocked) {
        return;
      }

      audio.currentTime = 0;

      audio.play().catch((error) => {
        console.warn("Sticker audio playback failed:", error.message);
      });
    });

    wrapper.addEventListener("mouseleave", () => {
      audio.pause();

      audio.currentTime = 0;
    });

    /*
      Touch devices don't have a true hover
      state. Keeping pointer interaction here
      allows the browser to trigger the same
      audio after a user gesture.
    */

    wrapper.addEventListener("pointerdown", () => {
      if (!audioUnlocked) {
        return;
      }

      audio.currentTime = 0;

      audio.play().catch(() => {});
    });
  }

  /* =======================================================
     STICKER RENDERING
     ======================================================= */

  function renderStickers(stickersData, animate = true) {
    const isMobile = window.innerWidth <= 768;

    const oldStickers = stickersContainer.querySelectorAll(".sticker-wrapper");

    oldStickers.forEach((sticker) => {
      sticker.classList.remove("visible");

      setTimeout(() => {
        if (sticker.parentNode) {
          sticker.remove();
        }
      }, 1000);
    });

    if (!Array.isArray(stickersData) || stickersData.length === 0) {
      return;
    }

    stickersData.forEach((data, index) => {
      if (data.minViewport && window.innerWidth < data.minViewport) {
        return;
      }

      const wrapper = document.createElement("div");

      wrapper.classList.add("sticker-wrapper");

      /*
          Desktop:
          use the original absolute coordinates.

          Mobile:
          CSS moves the wrapper into the
          flex row below the socials.
        */

      if (!isMobile) {
        wrapper.style.top = data.top;

        wrapper.style.left = data.left;

        wrapper.style.width = data.size || "80px";

        wrapper.style.height = data.size || "80px";
      } else {
        wrapper.classList.add("flex-row");
      }

      if (Array.isArray(data.hide)) {
        data.hide.forEach((device) => {
          // Dynamically add data-hide-mobile, data-hide-tablet, or data-hide-desktop
          wrapper.setAttribute(`data-hide-${device}`, "");
        });
      }

      if (data.filter) {
        wrapper.style.filter = `url(#${data.filter})`;
      }

      if (!animate) {
        wrapper.style.transition = "none";
      } else {
        wrapper.style.transitionDelay = `${index * 0.1}s`;
      }

      const content = document.createElement("div");

      content.classList.add("sticker-content");

      if (data.src.endsWith(".svg")) {
        content.classList.add("svg");

        content.style.maskImage = `url("${data.src}")`;
        content.style.maskPosition = "center";
        content.style.maskSize = "contain";
        content.style.maskRepeat = "no-repeat";
      } else {
        content.style.backgroundImage = `url("${data.src}")`;
      }

      /*
          Inner element owns the perpetual
          animation, while wrapper owns the
          fade/position transition.
        */

      if (data.animation) {
        content.classList.add(`anim-${data.animation}`);
      }

      
      wrapper.appendChild(content);

      stickersContainer.appendChild(wrapper);

      attachStickerAudio(wrapper, data.audio);

      if (!animate) {
        /*
            No initial fade residue.
          */

        wrapper.classList.add("visible");

        void wrapper.offsetWidth;

        wrapper.style.transition = "";
      } else {
        requestAnimationFrame(() => {
          wrapper.classList.add("visible");
        });
      }
    });
  }

  /* =======================================================
     STATE UPDATE
     ======================================================= */
  function updateState(index, animate = true) {
    const state = states[index];

    if (!state) {
      return;
    }

    /* =======================================================
     ROPE / POND
     Show ONLY on the first state and only on mobile.
     ======================================================= */

    if (ropeContainer) {
      const isMobile = window.innerWidth <= 768;
      const shouldShowRope = index === 0 && isMobile;

      if (shouldShowRope) {
        // Completely reset the previous animation.
        ropeContainer.classList.remove("play");
        ropeContainer.classList.remove("is-visible");

        // Force browser reflow so the animation can restart.
        void ropeContainer.offsetWidth;

        // Reveal it.
        ropeContainer.classList.add("is-visible");

        // Start the rope drawing on the next frame.
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            ropeContainer.classList.add("play");
          });
        });
      } else {
        ropeContainer.classList.remove("play");
        ropeContainer.classList.remove("is-visible");
      }
    }

    /* =======================================================
     TEXT
     ======================================================= */

    renderSlingText(state.text, animate);

    /* =======================================================
     STICKERS
     ======================================================= */

    renderStickers(state.stickers || [], animate);

    if (state.collectorBox) {
      collector.button.classList.add("active");
      setCollectorData(state.collectorBox);
    } else {
      collector.button.classList.remove("active");
    }
  }

  /* =======================================================
     PHOTON TRANSITION
     ======================================================= */

  /*
    PhotonTransition is imported in index.html.

    The module exposes:
      window.photon
      currentIdx
      _textures
      isAnimating
      transitionTo()
  */

  touchArea.addEventListener("click", (event) => {
    if (isTransitionLocked) {
      return;
    }

    if (!window.photon) {
      /*
          Fallback if Photon failed to load.
        */

      currentStateIndex = (currentStateIndex + 1) % states.length;

      updateState(currentStateIndex, true);

      return;
    }

    /*
        Don't allow a second click while
        Photon is already transitioning.
      */

    if (window.photon._transitions.length >= 2) {
      return;
    }

    isTransitionLocked = true;

    gallery.style.pointerEvents = "none";

    gallery.style.cursor = "progress";

    /*
        Change text/stickers immediately
        when the image transition begins.
      */

    currentStateIndex = (currentStateIndex + 1) % states.length;

    updateState(currentStateIndex, true);

    /*
        Determine the actual Photon texture
        count instead of assuming two images.
      */

    const textureCount =
      Array.isArray(window.photon._textures) && window.photon._textures.length
        ? window.photon._textures.length
        : states.length;

    const currentPhotonIndex =
      typeof window.photon.currentIdx === "number"
        ? window.photon.currentIdx
        : 0;

    const nextPhotonIndex = (currentPhotonIndex + 1) % textureCount;

    /*
        Keep the transition anchored at
        the user's click location.
      */

    window.photon.transitionTo(nextPhotonIndex, event.clientX, event.clientY);

    /*
        Original recovered interaction:
        block gallery clicks for 2 seconds.
      */

    setTimeout(() => {
      isTransitionLocked = false;

      gallery.style.pointerEvents = "auto";

      gallery.style.cursor = "pointer";
    }, 700);
  });

  /* =======================================================
     RESIZE
     ======================================================= */

  let resizeTimer;
  let lastWidth = window.innerWidth;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      const currentWidth = window.innerWidth;

      if (currentWidth === lastWidth) {
        return; // height-only change → ignore
      }

      lastWidth = currentWidth;

      renderStickers(states[currentStateIndex]?.stickers || [], false);
    }, 150);
  });

  /* =======================================================
     INITIALIZATION
     ======================================================= */

  updateState(0, true);
});

/* =========================================================
   COLLECTOR
   ========================================================= */

const collector = {
  button: document.getElementById("throw-button"),
  canvas: document.getElementById("throw-canvas"),
  ctx: document.getElementById("throw-canvas").getContext("2d"),

  data: [],
  images: [],
  index: 0,
  dpr: 1,
  frame: null,

  currentIndex: 0,
  hideTimer: null,

  state: {
    visible: false,
    phase: "idle",
    image: null,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    rotation: 0,
    opacity: 0,
    nameOpacity: 0,
    blanketRotation: 0,
    shownUntil: 0,
  },
};

/* =========================================================
   PUBLIC DATA API
   =========================================================

   Use:

   setCollectorData([
     { name: "Harry", url: "/harry.webp" },
     { name: "Memory", url: "/memory.webp" }
   ]);

*/

function setCollectorData(data = []) {
  if (!Array.isArray(data)) {
    console.warn("Collector data must be an array.");
    return;
  }

  collector.data = data.filter(
    (item) =>
      item && typeof item.name === "string" && typeof item.url === "string",
  );

  collector.images = collector.data.map((item) => {
    const image = new Image();
    image.src = item.url;
    return image;
  });

  collector.index = 0;
}

/* =========================================================
   CANVAS
   ========================================================= */

function resizeCollector() {
  const rect = collector.canvas.parentElement.getBoundingClientRect();

  collector.dpr = Math.min(window.devicePixelRatio || 1, 2);

  collector.canvas.width = rect.width * collector.dpr;

  collector.canvas.height = rect.height * collector.dpr;

  collector.canvas.style.width = `${rect.width}px`;

  collector.canvas.style.height = `${rect.height}px`;

  collector.ctx.setTransform(collector.dpr, 0, 0, collector.dpr, 0, 0);

  renderCollector();
}

/* =========================================================
   HELPERS
   ========================================================= */

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));

const easeOut = (v) => 1 - Math.pow(1 - v, 3);

const easeInOut = (v) =>
  v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;

function getRect(element) {
  const rect = element.getBoundingClientRect();
  const parent = collector.canvas.parentElement.getBoundingClientRect();

  return {
    x: rect.left - parent.left,
    y: rect.top - parent.top,
    width: rect.width,
    height: rect.height,
  };
}

/* =========================================================
   DRAW
   ========================================================= */

function drawPie(x, y, width, height, rotation) {
  const ctx = collector.ctx;

  const cx = x + width / 2;
  const cy = y + height / 2;
  const radius = Math.hypot(width, height);

  const count = 16;
  const slice = (Math.PI * 2) / count;

  const styles = getComputedStyle(document.documentElement);

  const dark = styles.getPropertyValue("--color-collector-dark").trim();

  const light = styles.getPropertyValue("--color-collector-light").trim();

  ctx.save();

  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();

  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.translate(-cx, -cy);

  for (let i = 0; i < count; i++) {
    ctx.beginPath();

    ctx.moveTo(cx, cy);

    ctx.arc(cx, cy, radius, i * slice, (i + 1) * slice);

    ctx.closePath();

    ctx.fillStyle = i & 1 ? light : dark;

    ctx.fill();
  }

  ctx.restore();
}

function drawBlanket(gallery) {
  const padding = 10;
  const x = gallery.x - padding;
  const y = gallery.y - padding;
  const width = gallery.width + padding * 2;
  const height = gallery.height + padding * 2;

  collector.ctx.save();

  collector.ctx.beginPath();
  collector.ctx.roundRect(x, y, width, height, 4);
  collector.ctx.clip();

  drawPie(x, y, width, height, collector.state.blanketRotation);

  collector.ctx.restore();

  // collector.ctx.strokeStyle = "rgba(0,0,0,.8)";

  // collector.ctx.lineWidth = 1;

  // collector.ctx.strokeRect(x, y, width, height);
}

function drawImage() {
  const s = collector.state;

  if (!s.image || s.opacity <= 0) {
    return;
  }

  const ctx = collector.ctx;

  ctx.save();

  ctx.globalAlpha = s.opacity;

  ctx.translate(s.x, s.y);
  ctx.rotate(s.rotation);

  ctx.shadowColor = "rgba(0,0,0,.35)";

  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  ctx.drawImage(s.image, -s.width / 2, -s.height / 2, s.width, s.height);

  ctx.restore();
}
function drawName(gallery) {
  const s = collector.state;
  const styles = getComputedStyle(document.documentElement);

  if (!s.image || s.nameOpacity <= 0) {
    return;
  }

  const item = collector.data[collector.currentIndex];

  if (!item) return;

  const ctx = collector.ctx;

  const textX = gallery.x + gallery.width / 2;
  const textY = gallery.y + gallery.height + 28;

  ctx.save();

  ctx.globalAlpha = s.nameOpacity;

  ctx.font = "500 12px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  /*
   * Sticker outline
   */
  // ctx.lineJoin = "round";
  // ctx.lineWidth = 0;
  // ctx.strokeStyle = styles.getPropertyValue("--color-background-page").trim();

  /*
   * Subtle sticker shadow
   */
  // ctx.shadowColor = "rgba(0, 0, 0, 0.18)";
  // ctx.shadowBlur = 4;
  // ctx.shadowOffsetX = 0;
  // ctx.shadowOffsetY = 2;

  /*
   * White outline
   */
  // ctx.strokeText(item.name, textX, textY);

  /*
   * Remove shadow before drawing text
   */
  // ctx.shadowColor = "transparent";
  // ctx.shadowBlur = 0;
  // ctx.shadowOffsetX = 0;
  // ctx.shadowOffsetY = 0;

  /*
   * Actual text
   */
  ctx.fillStyle = styles.getPropertyValue("--color-text-primary").trim();

  ctx.fillText(item.name, textX, textY);

  ctx.restore();
}

/* =========================================================
   RENDER
   ========================================================= */

function renderCollector() {
  const width = collector.canvas.width / collector.dpr;

  const height = collector.canvas.height / collector.dpr;

  collector.ctx.clearRect(0, 0, width, height);

  if (!collector.state.visible) {
    return;
  }

  const gallery = getRect(document.getElementById("gallery"));

  drawBlanket(gallery);
  drawImage();
  drawName(gallery);
}

/* =========================================================
   THROW
   ========================================================= */

function throwCollector() {
  if (!collector.data.length) {
    console.warn("No collector data.");
    return;
  }

  const image = collector.images[collector.index];
  collector.currentIndex = collector.index;

  if (!image || !image.complete || !image.naturalWidth) {
    console.warn(
      "Collector image hasn't loaded yet:",
      collector.data[collector.index]?.url,
    );
    return;
  }

  const gallery = getRect(document.getElementById("gallery"));

  const button = getRect(collector.button);

  const startX = button.x + button.width / 2;

  const startY = button.y + button.height / 2;

  const endX = gallery.x + gallery.width / 2;

  const endY = gallery.y + gallery.height / 2;

  const ratio = image.naturalWidth / image.naturalHeight;

  const maxWidth = gallery.width * 0.58;

  const maxHeight = gallery.height * 0.62;

  let width = maxWidth;
  let height = width / ratio;

  if (height > maxHeight) {
    height = maxHeight;
    width = height * ratio;
  }

  const replacing = collector.state.visible && collector.state.image;

  collector.state.visible = true;
  collector.state.phase = "throwing";
  collector.state.image = image;

  clearTimeout(collector.hideTimer);
  collector.hideTimer = null;

  collector.canvas.classList.add("is-visible");
  document.getElementById("gallery").classList.add("collector-active");

  collector.state.width = width;
  collector.state.height = height;

  collector.state.x = startX;
  collector.state.y = startY;

  collector.state.rotation = 0;
  collector.state.opacity = replacing ? 0 : 1;
  collector.state.nameOpacity = 0;

  const duration = replacing ? 700 : 900;

  const arc = replacing ? 80 : 150;

  const start = performance.now();

  cancelAnimationFrame(collector.frame);

  function animate(now) {
    const p = clamp((now - start) / duration);

    const eased = easeOut(p);

    collector.state.x = startX + (endX - startX) * eased;

    collector.state.y =
      startY + (endY - startY) * eased - Math.sin(eased * Math.PI) * arc;

    collector.state.rotation = Math.sin(eased * Math.PI) * -0.12;

    if (replacing) {
      collector.state.opacity = clamp((eased - 0.55) / 0.45);
    }

    renderCollector();

    if (p < 1) {
      collector.frame = requestAnimationFrame(animate);

      return;
    }

    settleCollector(gallery);
  }

  collector.frame = requestAnimationFrame(animate);

  collector.index = (collector.index + 1) % collector.data.length;
}

/* =========================================================
   SETTLE
   ========================================================= */

function settleCollector(gallery) {
  const s = collector.state;

  s.x = gallery.x + gallery.width / 2;

  s.y = gallery.y + gallery.height / 2;

  s.rotation = 0;
  s.opacity = 1;
  s.phase = "settling";

  const start = performance.now();

  function fadeName(now) {
    const p = clamp((now - start) / 500);

    s.nameOpacity = easeOut(p);

    renderCollector();

    if (p < 1) {
      collector.frame = requestAnimationFrame(fadeName);
      return;
    }

    s.nameOpacity = 1;
    s.phase = "settled";

    s.shownUntil = performance.now() + 1000;

    collector.frame = requestAnimationFrame(waitCollector);
  }

  collector.frame = requestAnimationFrame(fadeName);
}

/* =========================================================
   WAIT
   ========================================================= */

function waitCollector(now) {
  if (collector.state.phase !== "settled") {
    return;
  }

  if (now < collector.state.shownUntil) {
    collector.frame = requestAnimationFrame(waitCollector);
    return;
  }

  hideCollector();
}

/* =========================================================
   HIDE
   ========================================================= */

function hideCollector() {
  const start = performance.now();

  function hide(now) {
    const p = clamp((now - start) / 500);

    const eased = easeInOut(p);

    collector.state.opacity = 1 - eased;

    collector.state.nameOpacity = 1 - eased;

    renderCollector();

    if (p < 1) {
      collector.frame = requestAnimationFrame(hide);
      return;
    }

    // Image + name are now fully faded out.
    // Start fading the entire canvas.
    collector.canvas.classList.remove("is-visible");

    // Keep rendering the canvas while its CSS fade runs.
    collector.hideTimer = setTimeout(() => {
      collector.state.visible = false;
      collector.state.phase = "idle";
      collector.state.image = null;
      collector.state.opacity = 0;
      collector.state.nameOpacity = 0;

      collector.frame = null;
      collector.hideTimer = null;

      renderCollector();
    }, 500);

    document.getElementById("gallery").classList.remove("collector-active");
  }

  collector.frame = requestAnimationFrame(hide);
}

/* =========================================================
   BLANKET ROTATION
   ========================================================= */

function blanketLoop() {
  if (collector.state.visible) {
    collector.state.blanketRotation += 0.0015;

    renderCollector();
  }

  requestAnimationFrame(blanketLoop);
}

/* =========================================================
   EVENTS
   ========================================================= */

collector.button.addEventListener("click", throwCollector);

window.addEventListener("resize", resizeCollector);

const aboutMeButton = document.querySelector(".about-me-hit");
aboutMeButton.addEventListener("click", (e) => {
  e.preventDefault();
  window.navigateTo("/", 500);
});

/* =========================================================
   INITIALIZE
   ========================================================= */

resizeCollector();
blanketLoop();
