// Delay
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Load a script
export function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src = src;
    script.onload = resolve;
    script.onerror = reject;

    document.head.appendChild(script);
  });
}

// Navigate after a delay
export async function navigateTo(url, ms, target = "") {
  ms = Number(ms) || 0;

  return sleep(ms).then(() => {
    if (target === "_blank") {
      window.open(url, "_blank");
    } else {
      window.location.href = url;
    }
  });
}

// Apply and remove animation class
export function playAnimation(applyTo, animationClass) {
  const el =
    applyTo instanceof Element ? applyTo : document.querySelector(applyTo);

  if (!el) return;

  el.classList.remove(animationClass);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.classList.add(animationClass);

      el.addEventListener(
        "animationend",
        () => {
          el.classList.remove(animationClass);
        },
        { once: true },
      );
    });
  });
}

// Copy to clipboard
export async function copyToClipboard(text) {
  if (text === "copyURL") text = window.location.href;
  return navigator.clipboard.writeText(text);
}

// Navigate to the previous page
export async function navigateToPreviousPage() {
  const referrer = document.referrer;

  const sameSite =
    referrer && new URL(referrer).origin === window.location.origin;

  return sleep(700).then(() => {
    if (sameSite && referrer !== window.location.href) {
      window.location.href = referrer;
    } else {
      window.location.href = "/";
    }
  });
}

export function handleBackButtonClick(button) {
  navigator.vibrate?.(15);
  button.classList.add("hide-tooltip");
  playAnimation(button, "animate-soft-touch");
  setTimeout(() => {
    button.classList.remove("hide-tooltip");
  }, 1000);

  return navigateToPreviousPage();
}

// Preload an image
export function preloadImage(url) {
  const link = document.createElement("link");

  link.href = url;
  link.rel = "preload";
  link.as = "image";

  document.head.appendChild(link);
}

// Download a file
export async function downloadFile(resource) {
  const response = await fetch(resource);

  if (!response.ok) {
    throw new Error(`Download failed: ${response.status}`);
  }

  const parsedUrl = new URL(resource, window.location.origin);
  const pathname = parsedUrl.pathname;
  const fileName =
    decodeURIComponent(pathname.split("/").pop()) || "downloaded-file";

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);

  link.click();

  link.remove();
  URL.revokeObjectURL(url);
}

// Helper to save discovered easter eggs in local storage
export function setDiscoveredEgg(index, imgUrl) {
  const STORAGE_KEY = "easter_cards";
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]").filter(
    (e) => e.index !== index,
  );

  stored.push({ index, img: imgUrl, download: imgUrl });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}
