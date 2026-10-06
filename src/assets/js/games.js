// Game Page
const BACK_IMAGES = [
  "/media/images/mr-bean-stare.webp",
  "/media/images/monalisa-brother.webp",
  "/media/images/oh-shit.webp",
  "/media/images/stars-in-sky.webp",
  "/media/images/dummy-piece.webp",
  "/media/images/change-my-diapers.webp",
];

const FRONT_IMAGE = "/media/images/black-box.webp";
const CAT_IMAGE = "/media/images/nyan-cat.webp";

const DOM = {
  blueBox: document.querySelector("#blue-box"),
  redBox: document.querySelector("#red-box"),
  tilesContainer: document.querySelector(".tiles-container"),
  characterContainer: document.querySelector(".game-character-betting"),
  sameSizeContainer: document.querySelector(".game-same-size-boxes"),
};

function areBoxesSameSize() {
  const { blueBox, redBox } = DOM;

  if (!blueBox || !redBox) {
    return false;
  }

  const blue = blueBox.getBoundingClientRect();
  const red = redBox.getBoundingClientRect();

  return (
    Math.abs(blue.width - red.width) <= 1 &&
    Math.abs(blue.height - red.height) <= 8
  );
}

function lockBoxesAtCurrentSize() {
  const { blueBox, redBox } = DOM;

  if (!blueBox || !redBox) {
    return;
  }

  const { width, height } = blueBox.getBoundingClientRect();

  // These values are dynamic, so inline styles are appropriate here.
  blueBox.style.width = `${width}px`;
  blueBox.style.height = `${height}px`;

  redBox.style.width = `${width}px`;
  redBox.style.height = `${height}px`;

  // Static state is handled by Tailwind.
  blueBox.classList.add("transition-none", "pointer-events-none");
  redBox.classList.add("transition-none", "pointer-events-none");
}

function showCat() {
  const { sameSizeContainer } = DOM;

  if (!sameSizeContainer) {
    return;
  }

  // Don't create the cat twice.
  if (sameSizeContainer.querySelector(".same-size-cat")) {
    return;
  }

  sameSizeContainer.classList.add("relative");

  const cat = document.createElement("img");

  cat.src = CAT_IMAGE;
  cat.alt = "Nyan Cat";
  cat.classList.add("same-size-cat");

  sameSizeContainer.appendChild(cat);
}

function trackBoxSize() {
  const { blueBox, redBox } = DOM;

  if (!blueBox || !redBox) {
    return;
  }

  let finished = false;

  const finish = () => {
    if (finished || !areBoxesSameSize()) {
      return;
    }

    finished = true;

    observer.disconnect();

    lockBoxesAtCurrentSize();
    showCat();
  };

  const observer = new ResizeObserver(() => {
    finish();
  });

  observer.observe(blueBox);
  observer.observe(redBox);

  // Handle the case where they are already the same size.
  finish();
}

function createTile(backImage) {
  const tile = document.createElement("div");
  tile.classList.add("tile");

  const inner = document.createElement("div");
  inner.classList.add("tile-inner");

  const front = document.createElement("div");
  front.classList.add("tile-front");

  const frontImage = document.createElement("img");
  frontImage.src = FRONT_IMAGE;
  frontImage.alt = "Front Image";
  frontImage.loading = "lazy";
  frontImage.decoding = "async";

  const back = document.createElement("div");
  back.classList.add("tile-back");

  const backImageElement = document.createElement("img");
  backImageElement.src = backImage;
  backImageElement.alt = "Back Image";
  backImageElement.loading = "lazy";
  backImageElement.decoding = "async";

  front.appendChild(frontImage);
  back.appendChild(backImageElement);

  inner.append(front, back);
  tile.appendChild(inner);

  return tile;
}

function renderTiles() {
  const { tilesContainer } = DOM;

  if (!tilesContainer) {
    return;
  }

  const fragment = document.createDocumentFragment();

  BACK_IMAGES.forEach((image) => {
    fragment.appendChild(createTile(image));
  });

  tilesContainer.replaceChildren(fragment);
}

function initializeTileInteractions() {
  const { tilesContainer } = DOM;

  if (!tilesContainer) {
    return;
  }

  // One listener instead of one listener per tile.
  tilesContainer.addEventListener("click", (event) => {
    const tile = event.target.closest(".tile");

    if (!tile || !tilesContainer.contains(tile)) {
      return;
    }

    tile.classList.add("rotate");
  });
}

function initializeCharacterInteractions() {
  const { characterContainer } = DOM;

  if (!characterContainer) {
    return;
  }

  // Event delegation: one listener for all characters.
  characterContainer.addEventListener("click", (event) => {
    const character = event.target.closest("img[data-animation]");

    if (!character || !characterContainer.contains(character)) {
      return;
    }

    const animationClass = character.dataset.animation;

    if (!animationClass) {
      return;
    }

    playAnimation(character, animationClass);
  });
}

function initializeGamePage() {
  renderTiles();
  initializeTileInteractions();
  initializeCharacterInteractions();
  trackBoxSize();
}

initializeGamePage();
