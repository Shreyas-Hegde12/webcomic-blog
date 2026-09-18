// Easter egg — Thanos hand
async function bringThanosHandToView() {
  const text = document.querySelector(".easter-text");
  const container = document.querySelector(".easter");

  await loadScript(
    "https://cdnjs.cloudflare.com/ajax/libs/dom-to-image/2.6.0/dom-to-image.min.js",
  );

  const snapContent = `
      <div class="thanos-hand-wrapper levitate cursor-pointer" onclick="thanosSnap()">
        <div class="thanos-hand"></div>
      </div>
  
  `;
  container.insertAdjacentHTML("beforeend", snapContent);

  text.innerHTML = "Snap the hand and kill half the website.";
}

// Thanos Snap Effect
function thanosSnap() {
  const thanosHandEle = document.querySelector(".thanos-hand");

  if (thanosHandEle.style.pointerEvents === "none") return;

  new Audio("/media/music/sfx/thanos-snap-sound.mp3").play();

  thanosHandEle.classList.add("animate-thanos-hand");
  navigator.vibrate([15, 150, 10, 10, 15, 40, 10]);

  sleep(2000).then(vanishAfterSnap);

  thanosHandEle.style.pointerEvents = "none";
}

function clamp(m, a, b) {
  return Math.max(a, Math.min(b, m));
}

function vanishAfterSnap() {
  new Audio("/media/music/sfx/thanos-dust-2.mp3").play();

  const number = 32;

  const area = document.querySelector("[data-animate-vanish]");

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
          // content.style.opacity = 0;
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
      <p
        style="
          width: 85%;
          max-width: 500px;
          font-family: acme;
          font-size: min(5.5vw, 26px);
          text-align: center;
          margin-top: clamp(10px, 5%, 60px);
        "
      >
        "Hope you liked the easter egg."<br>
        <span style="font-size: 0.8em; opacity: 0.8;">
          — Shreyas
        </span>
      </p>

      <div
        style="
          margin-top: min(10%, 50px);
          display: flex;
          flex-direction: column;
          align-items: center;
        "
      >
        <p
          style="
            width: 100%;
            text-align: center;
            font-family: sedan;
            font-style: italic;
            font-size: min(5vw, 22px);
            margin: 0 0 min(15%, 70px) 0;
            opacity: 0.9;
          "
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
            src="https://res.cloudinary.com/dzss5ged8/image/upload/c4_klzsa9.png"
            style="
              width: min(75vw, 300px);
              height: auto;
              aspect-ratio: 16/22.3;
              border-radius: 6px;
              filter:
                drop-shadow(0 10px 15px rgba(0,0,0,0.3))
                drop-shadow(0 0 10px var(--color-bg-muted));
              animation: swing 5s ease-in-out infinite;
            " class="image-background"
            alt="easter egg card preview"
          />
        </a>

        <p
          onclick="window.location.href='/extras/#reward-reveal';"
          style="
            font-family: sedan;
            font-style: italic;
            font-size: min(4vw, 18px);
            margin: min(10%, 40px) 0 min(10%, 60px) 0;
            text-align: center;
            opacity: 0.7;
            cursor: pointer;
          "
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

    setTimeout(() => {
      document.querySelector(".txt").classList.add("animate-fade-in");

      setDiscoveredEgg(
        1,
        "https://res.cloudinary.com/dzss5ged8/image/upload/c4_klzsa9.png",
      );
    }, 1000);
  }, 2500);
}
