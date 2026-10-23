import { loadScript, sleep, setDiscoveredEgg } from "./helpers.js";

export async function bringThanosHandToView() {
  const text = document.querySelector(".easter-text");
  const container = document.querySelector(".easter");

  await loadScript(
    "https://cdnjs.cloudflare.com/ajax/libs/dom-to-image/2.6.0/dom-to-image.min.js",
  );

  const snapWrapper = document.createElement("div");
  snapWrapper.className = "thanos-hand-wrapper animate-levitate cursor-pointer";
  snapWrapper.innerHTML = `<div class="thanos-hand"></div>`;

  // Attach event listener via JS instead of inline onclick="thanosSnap()"
  snapWrapper.addEventListener("click", thanosSnap);

  container.appendChild(snapWrapper);

  if (text) {
    text.innerText = "Time to go. Snap me.";
  }
}

// Private helper
function thanosSnap() {
  const thanosHandEle = document.querySelector(".thanos-hand");

  if (!thanosHandEle || thanosHandEle.style.pointerEvents === "none") return;

  new Audio("/media/music/sfx/thanos-snap-sound.mp3").play();

  thanosHandEle.classList.add("animate-thanos-hand");
  if (navigator.vibrate) {
    navigator.vibrate([5, 100, 8, 50, 3, 120, 2]);
  }

  sleep(2000).then(vanishAfterSnap);

  thanosHandEle.style.pointerEvents = "none";
}

// Private helper
function clamp(m, a, b) {
  return Math.max(a, Math.min(b, m));
}

// Private helper
function vanishAfterSnap() {
  new Audio("/media/music/sfx/thanos-dust-2.mp3").play();

  const number = 32;
  const area = document.querySelector("[data-animate-vanish]");

  if (!area) return;

  area.querySelectorAll("img[loading='lazy']").forEach((img) => {
    img.loading = "";
  });

  // Make a screenshot
  domtoimage.toPng(area).then((dataUrl) => {
    const img = new Image();
    img.src = dataUrl;

    img.onload = function () {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const idata = ctx.getImageData(0, 0, canvas.width, canvas.height);

      const datums = Array.from({ length: number }, () =>
        ctx.createImageData(canvas.width, canvas.height),
      );

      for (let f = 0; f < canvas.width; f++) {
        for (let k = 0; k < canvas.height; k++) {
          for (let l = 0; l < 2; l++) {
            const n = 4 * (k * canvas.width + f);

            let m = Math.floor(
              number * ((0.8 * f) / canvas.width + 0.1) +
                (number / 6) * (Math.random() - 0.5),
            );

            m = clamp(m, 0, number - 1);

            for (let p = 0; p < 4; p++) {
              datums[m].data[n + p] = idata.data[n + p];
            }
          }
        }
      }

      Array.from(area.children).forEach((child) => {
        child.style.opacity = "0";
      });

      datums.forEach((imagedata, i) => {
        const cloned = canvas.cloneNode();

        cloned.style.position = "absolute";
        cloned.style.top = "0";
        cloned.style.left = "0";
        cloned.style.pointerEvents = "none";

        area.style.transition = "all .1s ease-out";
        cloned.style.transition = "all 1.5s ease-out " + i / number + "s";

        cloned.getContext("2d").putImageData(imagedata, 0, 0);
        area.appendChild(cloned);

        setTimeout(() => {
          const angle = (Math.random() - 0.5) * 2 * Math.PI;
          const rotateAngle = 15 * (Math.random() - 0.5);

          cloned.style.transform =
            "rotate(" +
            rotateAngle +
            "deg) translate(" +
            60 * Math.cos(angle) +
            "px," +
            60 * Math.sin(angle) +
            "px) rotate(" +
            rotateAngle +
            "deg)";

          cloned.style.opacity = 0;
        }, 100);
      });
    };
  });

  const txtHTML = `
    <div
      style="
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        opacity: 0;
      "
      class="txt"
    >
      <div
        style="
          margin-top: min(10%, 50px);
          display: flex;
          flex-direction: column;
          align-items: center;
        "
      >
        <p
          style='
            width: 100%;
            text-align: center;
            font-family: "Open Sans", sans-serif;
            font-style: italic;
            font-size: min(4.7vw, 22px);
            margin: 0 0 min(10%, 50px) 0;
            opacity: 0.9;
          '
        >
          Collectible Easter Card
        </p>

        <a
          href="/extras/#reward-reveal"
          aria-label="View Easter Egg Reward"
          style="
            display: block;
            outline: none;
            cursor: pointer;
          "
        >
          <img
            src="/media/images/easter-card-1.webp"
            style="
              width: min(70vw, 280px);
              height: auto;
              aspect-ratio: 16/22.3;
              border-radius: 6px;
              filter:
                drop-shadow(0 10px 15px rgba(0,0,0,0.3))
                drop-shadow(0 0 10px var(--color-bg-muted));
              animation: swing 5s ease-in-out infinite;
            " class="image-background"
            alt="easter egg card preview"
            draggable="false"
          />
        </a>

        <p
          id="reward-tap-link"
          style='
            font-family: "Open Sans", sans-serif;
            font-style: italic;
            font-size: min(4vw, 18px);
            margin: min(10%, 40px) 0 min(10%, 60px) 0;
            text-align: center;
            opacity: 0.7;
            cursor: pointer;
          '
        >
          (Tap to reveal)
        </p>
      </div>
    </div>
  `;

  area.style.height = "auto";

  setTimeout(() => {
    area.classList.add("flex", "items-center", "justify-center");
    area.innerHTML = txtHTML;
    area.style.overflow = "visible";

    const tapLink = area.querySelector("#reward-tap-link");
    if (tapLink) {
      tapLink.addEventListener("click", () => {
        window.location.href = "/extras/#reward-reveal";
      });
    }

    setTimeout(() => {
      const txtEle = document.querySelector(".txt");
      if (txtEle) txtEle.classList.add("animate-fade-in");

      setDiscoveredEgg(1, "/media/images/easter-card-1.webp");
    }, 1000);
  }, 2500);
}
