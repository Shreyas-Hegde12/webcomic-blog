// Game Page
function sizeTracker() {
  const blueBox = document.querySelector("#blue-box");
  const redBox = document.querySelector("#red-box");

  if (!blueBox || !redBox) return;

  const sizetrack = setInterval(() => {
    const blue = blueBox.getBoundingClientRect();
    const red = redBox.getBoundingClientRect();

    if (
      Math.abs(blue.width - red.width) <= 1 &&
      Math.abs(blue.height - red.height) <= 2
    ) {
      clearInterval(sizetrack);
      fireAlert();
    }
  }, 10);
}

sizeTracker();
