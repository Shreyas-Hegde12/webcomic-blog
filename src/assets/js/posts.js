// for random comic button
const comicDataElement = document.getElementById("comic-links-data");
const comicLinks = JSON.parse(comicDataElement.textContent);

const comictitle = document.getElementById("comic-title");
const previousComic = document.querySelector(".nav-prev-btn a");
const nextComic = document.querySelector(".nav-next-btn a");

// Random Comic
function LuckyLink() {
  let destination, lucky;
  do {
    lucky = Math.floor(Math.random() * comicLinks.length);
    destination = comicLinks[lucky];
  } while (
    new URL(destination, window.location.origin).pathname ===
    window.location.pathname
  );

  playAnimation(".nav-random-btn", "shake-btn", 900);
  navigateAfter(destination, 1000);
}

function polishComicPage() {
  // a. comic title and alt
  // document.querySelector('.comic-img').title = comictitle.innerHTML;

  // b. tweet links
  const COMIC_URL = window.location.origin + window.location.pathname;
  const TWEET_TEXT = "A comic by @short_comix";
  const tweetHref =
    "https://twitter.com/share?url=" + COMIC_URL + "&text=" + TWEET_TEXT;
  document.querySelector(".tweet").href = tweetHref;

  // c. gmail comments
  if (window.location.pathname == "/2021/09/whythehell/") {
    document.querySelector(".gmail-comments").style.display = "block";
  }

  // d. mobile menu stick to bottom for small squarey comics
  if (document.querySelector(".sq") !== null) {
    const mobmenu = document.querySelector("#open-mobile-menu");
    mobmenu.style.position = "absolute";
    mobmenu.style.top =
      document.querySelector(".social-icons").getBoundingClientRect().top +
      "px";
  }

  // e. Keyboard Comic Navigation
  if (window.innerWidth > 800) {
    document.addEventListener("keydown", (e) => {
      if (
        e.key == "ArrowLeft" &&
        previousComic?.pathname != location.pathname
      ) {
        window.open(previousComic.href, "_self");
      }
      if (e.key == "ArrowRight" && nextComic?.pathname != location.pathname) {
        window.open(nextComic.href, "_self");
      }
    });
  }
}

function disqusConfig() {
  document.getElementById("disqus_thread").innerHTML = "";

  const disqusscript = document.createElement("script");

  disqusscript.src = "https://shortcomix.disqus.com/embed.js";
  disqusscript.setAttribute("data-timestamp", +new Date());
  disqusscript.async = true;

  document.body.appendChild(disqusscript);
}

function commentsSection() {
  const cmts = document.querySelector("#cmts");
  const cmtsOpen = cmts.style.display === "block";

  if (!cmtsOpen) {
    cmts.style.display = "block";

    document.querySelector(".open-comments-section p").innerHTML =
      "Hide Comments";

    document.querySelector(".social-icons").style.display = "none";

    // Show loader
    document.getElementById("disqus_loader").style.display = "flex";

    // Show Disqus
    document.getElementById("disqus_thread").style.display = "block";

    window.scrollBy({
      top: 300,
      left: 0,
      behavior: "smooth",
    });

    disqusConfig();

    // Hide loader after Disqus loads
    setTimeout(() => {
      document.getElementById("disqus_loader").style.display = "none";
    }, 1500);
  } else {
    cmts.style.display = "none";

    document.querySelector(".open-comments-section p").innerHTML =
      "Show Comments";

    document.querySelector(".social-icons").style.display = "flex";

    document.getElementById("disqus_loader").style.display = "none";
    document.getElementById("disqus_thread").style.display = "none";
  }
}

polishComicPage();
