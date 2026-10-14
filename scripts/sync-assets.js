/*
 * SYNC SOURCE FOLDER -> DESTINATION FOLDER (with png/jpg/jpeg/gif to .webp conversion of source folder images on fly)
 *
 * Destination is an exact mirror of Source.
 *
 * Rules:
 * - New source file        -> COPY
 * - Changed source file    -> REPLACE
 * - Unchanged source      -> SKIP
 * - Unpublished comic      -> SKIP & PRUNE from destination
 * - Deleted source file   -> DELETE from destination
 * - Deleted source dir    -> DELETE from destination
 *
 * Images:
 * JPG / JPEG / PNG -> WebP
 * Width max: 800px (comics) / 600px (others)
 * WebP quality: 85
 *
 * SEO naming:
 * comics/1.jpg       -> comics/001_life_with_cats.webp
 * thumbnails/1.jpg   -> thumbnails/001_life_with_cats.webp
 *
 * PDFs:
 * PDF -> Linearized PDF (via qpdf on the fly)
 *
 * The synchronization uses CONTENT comparison rather than filesystem modification metadata
 */

import "dotenv/config";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);

// ============================================================
// CONFIGURATION
// ============================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SRC_DIR = process.env.SRC_DIR;
const DEST_DIR = process.env.DEST_DIR;

if (!SRC_DIR) {
  throw new Error("SRC_DIR is not configured");
}

if (!DEST_DIR) {
  throw new Error("DEST_DIR is not configured");
}

const ENABLE_SEO_RENAMING = true;

const COMICS_JSON_PATH = path.join(__dirname, "../src/_data/comics.json");

const TARGET_FOLDERS_FOR_RENAMING = ["comics", "thumbnails"];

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

function isPdf(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  return ext === ".pdf";
}

function isGif(fileName) {
  return path.extname(fileName).toLowerCase() === ".gif";
}

/**
 * Checks whether a file corresponds to a published comic.
 * Non-comic files or comics without `"published": false` return true.
 */
function isComicPublished(fileName, currentDir) {
  const parentFolder = path.basename(currentDir);

  if (!TARGET_FOLDERS_FOR_RENAMING.includes(parentFolder)) {
    return true;
  }

  const match = fileName.match(/\d+/);
  if (!match) {
    return true;
  }

  const comicNo = parseInt(match[0], 10);
  const comicInfo = comicsData.find(
    (c) => parseInt(String(c.number), 10) === comicNo,
  );

  // If entry is explicitly marked as unpublished, return false
  if (comicInfo && comicInfo.published === false) {
    return false;
  }

  return true;
}

/**
 * Get the SEO base filename for an image.
 *
 * Example:
 * 1.jpg -> 001_life_with_cats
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
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const paddedNo = String(comicInfo.number).padStart(3, "0");

  return `${paddedNo}-${safeTitle}`;
}

function getDestinationFileName(originalName, currentSrcDir) {
  if (!isImage(originalName)) {
    return originalName;
  }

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
  const parentFolder = path.basename(currentSrcDir);
  const maxWidth =
    parentFolder === "comics" || parentFolder === "comic" ? 800 : 600;

  const outputBuffer = await sharp(srcPath, {
    animated: isGif(srcPath),
  })
    .resize({
      width: maxWidth,
      withoutEnlargement: true,
    })
    .webp(WEBP_OPTIONS)
    .toBuffer();

  if (!fs.existsSync(destPath)) {
    console.log(`ADD IMAGE       ${srcPath} -> ${destPath}`);

    fs.mkdirSync(path.dirname(destPath), {
      recursive: true,
    });

    fs.writeFileSync(destPath, outputBuffer);
    return;
  }

  const existingBuffer = fs.readFileSync(destPath);
  const sourceOutputHash = hashBuffer(outputBuffer);
  const destHash = hashBuffer(existingBuffer);

  if (sourceOutputHash === destHash) {
    console.log(`SKIP (Image)   ${srcPath}`);
    return;
  }

  console.log(`UPDATE IMAGE    ${srcPath} -> ${destPath}`);
  fs.writeFileSync(destPath, outputBuffer);
}

// ============================================================
// PDF SYNC (LINEARIZATION)
// ============================================================

async function syncPdf(srcPath, destPath) {
  // Use a temporary output file for qpdf linearize operation
  const tempOutputPath = `${destPath}.tmp`;

  try {
    // Run qpdf to linearize the PDF for fast web viewing
    await execFileAsync("qpdf", ["--linearize", srcPath, tempOutputPath]);

    const outputBuffer = fs.readFileSync(tempOutputPath);

    if (!fs.existsSync(destPath)) {
      console.log(`ADD PDF        ${srcPath} -> ${destPath}`);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.renameSync(tempOutputPath, destPath);
      return;
    }

    const existingBuffer = fs.readFileSync(destPath);
    const sourceOutputHash = hashBuffer(outputBuffer);
    const destHash = hashBuffer(existingBuffer);

    if (sourceOutputHash === destHash) {
      console.log(`SKIP (PDF)     ${srcPath}`);
      fs.rmSync(tempOutputPath, { force: true });
      return;
    }

    console.log(`UPDATE PDF      ${srcPath} -> ${destPath}`);
    fs.renameSync(tempOutputPath, destPath);
  } catch (err) {
    // Clean up temp file if it exists
    if (fs.existsSync(tempOutputPath)) {
      fs.rmSync(tempOutputPath, { force: true });
    }
    // Pass the original error as the cause
    throw new Error(`Failed to linearize PDF (${srcPath}): ${err.message}`, {
      cause: err,
    });
  }
}

// ============================================================
// NORMAL FILE SYNC
// ============================================================

async function syncFile(srcPath, destPath) {
  if (!fs.existsSync(destPath)) {
    console.log(`ADD FILE       ${srcPath} -> ${destPath}`);

    fs.mkdirSync(path.dirname(destPath), {
      recursive: true,
    });

    fs.copyFileSync(srcPath, destPath);
    return;
  }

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

  const expectedDestinationNames = new Set(
    sourceEntries
      .filter((entry) => {
        if (entry.isDirectory() && entry.name === "bin") {
          return false;
        }

        // Exclude unpublished comics so any existing destination copy gets deleted
        if (!isComicPublished(entry.name, currentSrcDir)) {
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
  if (!fs.existsSync(currentDestDir)) {
    fs.mkdirSync(currentDestDir, {
      recursive: true,
    });
  }

  const entries = fs.readdirSync(currentSrcDir, {
    withFileTypes: true,
  });

  // 1. Remove obsolete, deleted, or newly unpublished destination items
  deleteExtraDestinationItems(currentSrcDir, currentDestDir);

  // 2. Process source files
  for (const entry of entries) {
    const srcPath = path.join(currentSrcDir, entry.name);

    // Skip "bin" folders
    if (entry.isDirectory() && entry.name === "bin") {
      continue;
    }

    if (entry.isDirectory()) {
      const destDirPath = path.join(currentDestDir, entry.name);
      await processDirectory(srcPath, destDirPath);
      continue;
    }

    // Skip unpublished comics
    if (!isComicPublished(entry.name, currentSrcDir)) {
      console.log(`SKIP (Unpublished) ${srcPath}`);
      continue;
    }

    // Image file processing
    if (isImage(entry.name)) {
      const destFileName = getDestinationFileName(entry.name, currentSrcDir);
      const destWebpPath = path.join(currentDestDir, destFileName);
      await syncImage(srcPath, destWebpPath, currentSrcDir);
      continue;
    }

    // PDF file processing (Linearization via qpdf)
    if (isPdf(entry.name)) {
      const destFileName = getDestinationFileName(entry.name, currentSrcDir);
      const destPdfPath = path.join(currentDestDir, destFileName);
      await syncPdf(srcPath, destPdfPath);
      continue;
    }

    // Non-image / Non-pdf regular file
    const destFileName = getDestinationFileName(entry.name, currentSrcDir);
    const destPath = path.join(currentDestDir, destFileName);
    await syncFile(srcPath, destPath);
  }
}

// ============================================================
// MAIN EXECUTION (TOP-LEVEL AWAIT)
// ============================================================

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
