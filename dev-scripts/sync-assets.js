/*
 * SYNC SOURCE FOLDER -> DESTINATION FOLDER (with png/jpg/jpeg/gif to .webp conversion of source folder images on fly)
 *
 * Destination is an exact mirror of Source.
 *
 * Rules:
 *   - New source file       -> COPY
 *   - Changed source file   -> REPLACE
 *   - Unchanged source     -> SKIP
 *   - Deleted source file  -> DELETE from destination
 *   - Deleted source dir   -> DELETE from destination
 *
 * Images:
 *   JPG / JPEG / PNG -> WebP
 *   Width max: 800px
 *   WebP quality: 85
 *
 * SEO naming:
 *   comic/1.jpg       -> comic/001_life_with_cats.webp
 *   thumbnails/1.jpg  -> thumbnails/001_life_with_cats.webp
 *
 * The synchronization uses CONTENT comparison rather than filesystem modification metadata
 */

const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// ============================================================
// CONFIGURATION
// ============================================================

const SRC_DIR = "D:/shortcomix/website/assets/";
const DEST_DIR = "./src/assets";

const ENABLE_SEO_RENAMING = true;

const COMICS_JSON_PATH = path.join(__dirname, "../src/_data/comics.json");

const TARGET_FOLDERS_FOR_RENAMING = ["comic", "thumbnails"];

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif"];

const WEBP_OPTIONS = {
  quality: 85,
};

// ============================================================
// LOAD COMIC DATA
// ============================================================

let comicsData = [];

if (ENABLE_SEO_RENAMING) {
  if (fs.existsSync(COMICS_JSON_PATH)) {
    comicsData = JSON.parse(fs.readFileSync(COMICS_JSON_PATH, "utf-8"));
  } else {
    console.warn(
      `[WARN] SEO Renaming is ON but comics.json was not found at:\n${COMICS_JSON_PATH}`,
    );
  }
}

// ============================================================
// HELPERS
// ============================================================

function isImage(fileName) {
  const ext = path.extname(fileName).toLowerCase();

  return IMAGE_EXTENSIONS.includes(ext);
}

function isGif(fileName) {
  return path.extname(fileName).toLowerCase() === ".gif";
}

/**
 * Get the SEO base filename for an image.
 *
 * Example:
 *
 *   1.jpg
 *   ->
 *   001_life_with_cats
 */
function getSeoFileName(originalName, currentDir) {
  if (!ENABLE_SEO_RENAMING) {
    return path.parse(originalName).name;
  }

  const parentFolder = path.basename(currentDir);

  if (!TARGET_FOLDERS_FOR_RENAMING.includes(parentFolder)) {
    return path.parse(originalName).name;
  }

  const match = originalName.match(/\d+/);

  if (!match) {
    return path.parse(originalName).name;
  }

  const comicNo = match[0];

  const comicInfo = comicsData.find(
    (c) => String(c.number) === String(parseInt(comicNo, 10)),
  );

  if (!comicInfo) {
    return path.parse(originalName).name;
  }

  const safeTitle = comicInfo.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  const paddedNo = String(comicInfo.number).padStart(3, "0");

  return `${paddedNo}_${safeTitle}`;
}

function getDestinationFileName(originalName, currentSrcDir) {
  // ----------------------------------------------------------
  // NORMAL FILE
  // ----------------------------------------------------------

  if (!isImage(originalName)) {
    return originalName;
  }

  // ----------------------------------------------------------
  // IMAGE
  // ----------------------------------------------------------

  const baseName = getSeoFileName(originalName, currentSrcDir);

  return `${baseName}.webp`;
}

// SHA-256 hash of a Buffer
function hashBuffer(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

// SHA-256 hash of a file
function hashFile(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);

    stream.on("data", (chunk) => {
      hash.update(chunk);
    });

    stream.on("end", () => {
      resolve(hash.digest("hex"));
    });

    stream.on("error", reject);
  });
}

// ============================================================
// IMAGE SYNC
// ============================================================

async function syncImage(srcPath, destPath, currentSrcDir) {
  /*
   * Comics get a maximum width of 800px.
   * All other images get a maximum width of 600px.
   */
  const parentFolder = path.basename(currentSrcDir);

  const maxWidth = parentFolder === "comic" ? 800 : 600;

  /*
   * Generate the expected WebP in memory.
   *
   * This means we compare the actual expected output instead
   * of relying on source/destination mtimes.
   */
  const outputBuffer = await sharp(srcPath, {
    // IMPORTANT: decode all frames when source is an animated GIF
    animated: isGif(srcPath),
  })
    .resize({
      width: maxWidth,
      withoutEnlargement: true,
    })
    .webp(WEBP_OPTIONS)
    .toBuffer();

  // Destination doesn't exist -> create it
  if (!fs.existsSync(destPath)) {
    console.log(`ADD IMAGE       ${srcPath} -> ${destPath}`);

    fs.mkdirSync(path.dirname(destPath), {
      recursive: true,
    });

    fs.writeFileSync(destPath, outputBuffer);

    return;
  }

  // Compare actual content
  const existingBuffer = fs.readFileSync(destPath);

  const sourceOutputHash = hashBuffer(outputBuffer);
  const destHash = hashBuffer(existingBuffer);

  if (sourceOutputHash === destHash) {
    console.log(`SKIP (Image)   ${srcPath}`);

    return;
  }

  // Existing WebP is different
  console.log(`UPDATE IMAGE    ${srcPath} -> ${destPath}`);

  fs.writeFileSync(destPath, outputBuffer);
}

// ============================================================
// NORMAL FILE SYNC
// ============================================================

async function syncFile(srcPath, destPath) {
  // Destination doesn't exist
  if (!fs.existsSync(destPath)) {
    console.log(`ADD FILE       ${srcPath} -> ${destPath}`);

    fs.mkdirSync(path.dirname(destPath), {
      recursive: true,
    });

    fs.copyFileSync(srcPath, destPath);

    return;
  }

  // Compare actual file content
  const sourceHash = await hashFile(srcPath);
  const destHash = await hashFile(destPath);

  if (sourceHash === destHash) {
    console.log(`SKIP (File)    ${srcPath}`);

    return;
  }

  console.log(`UPDATE FILE    ${srcPath} -> ${destPath}`);

  fs.copyFileSync(srcPath, destPath);
}

// ============================================================
// DELETE DESTINATION ITEMS THAT NO LONGER EXIST IN SOURCE
// ============================================================

function deleteExtraDestinationItems(currentSrcDir, currentDestDir) {
  if (!fs.existsSync(currentDestDir)) {
    return;
  }

  const sourceEntries = fs.readdirSync(currentSrcDir, {
    withFileTypes: true,
  });

  /*
   * Build the exact set of destination names that should exist
   * for the current source directory.
   *
   * This uses the same source -> destination mapping as the
   * actual sync logic.
   */
  const expectedDestinationNames = new Set(
    sourceEntries
      .filter((entry) => {
        // Ignore bin directories entirely
        if (entry.isDirectory() && entry.name === "bin") {
          return false;
        }

        return true;
      })
      .map((entry) => getDestinationFileName(entry.name, currentSrcDir)),
  );

  const destEntries = fs.readdirSync(currentDestDir, {
    withFileTypes: true,
  });

  for (const destEntry of destEntries) {
    /*
     * A destination item is valid if its name corresponds to
     * one of the source entries after applying the destination
     * filename mapping.
     *
     * This handles:
     *
     *   source: foo.txt
     *   dest:   foo.txt
     *
     *   source: foo.png
     *   dest:   foo.webp
     *
     *   source: comic/1.jpg
     *   dest:   comic/001_life_with_cats.webp
     */

    if (expectedDestinationNames.has(destEntry.name)) {
      continue;
    }

    const extraPath = path.join(currentDestDir, destEntry.name);

    console.log(`DELETE         ${extraPath}`);

    fs.rmSync(extraPath, {
      recursive: true,
      force: true,
    });
  }
}

// ============================================================
// DIRECTORY SYNC
// ============================================================

async function processDirectory(currentSrcDir, currentDestDir) {
  // Ensure destination exists
  if (!fs.existsSync(currentDestDir)) {
    fs.mkdirSync(currentDestDir, {
      recursive: true,
    });
  }

  const entries = fs.readdirSync(currentSrcDir, {
    withFileTypes: true,
  });

  // ----------------------------------------------------------
  // FIRST: REMOVE DESTINATION ITEMS NO LONGER IN SOURCE
  // ----------------------------------------------------------

  deleteExtraDestinationItems(currentSrcDir, currentDestDir);

  // ----------------------------------------------------------
  // THEN: PROCESS SOURCE
  // ----------------------------------------------------------

  for (const entry of entries) {
    const srcPath = path.join(currentSrcDir, entry.name);

    // --------------------------------------------------------
    // DIRECTORY
    // --------------------------------------------------------

    // SKIP "bin" folders
    if (entry.isDirectory() && entry.name === "bin") {
      continue;
    }

    if (entry.isDirectory()) {
      const destDirPath = path.join(currentDestDir, entry.name);

      await processDirectory(srcPath, destDirPath);

      continue;
    }

    // --------------------------------------------------------
    // IMAGE
    // --------------------------------------------------------

    if (isImage(entry.name)) {
      const destFileName = getDestinationFileName(entry.name, currentSrcDir);

      const destWebpPath = path.join(currentDestDir, destFileName);

      await syncImage(srcPath, destWebpPath, currentSrcDir);

      continue;
    }

    // --------------------------------------------------------
    // NORMAL FILE
    // --------------------------------------------------------

    const destFileName = getDestinationFileName(entry.name, currentSrcDir);

    const destPath = path.join(currentDestDir, destFileName);

    await syncFile(srcPath, destPath);
  }
}

// ============================================================
// MAIN
// ============================================================

(async () => {
  try {
    if (!fs.existsSync(SRC_DIR)) {
      console.error(`Source directory does not exist:\n${SRC_DIR}`);

      process.exit(1);
    }

    console.log("Starting asset processing...\n");

    await processDirectory(SRC_DIR, DEST_DIR);

    console.log("\nAsset sync complete.");
  } catch (err) {
    console.error("\nAsset sync failed:");

    console.error(err);

    process.exit(1);
  }
})();
