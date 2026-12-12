/*
- SYNC SOURCE FOLDER -> DESTINATION FOLDER (with png/jpg/jpeg/gif to .webp conversion of source folder images on fly)
 *
- - Destination is an exact mirror of Source.
 *
- - Rules:
-   - New source file        -> COPY / PROCESS
-   - Changed source file    -> REPLACE
-   - Unchanged source      -> SKIP
-   - Unpublished comic      -> SKIP & PRUNE from destination
-   - Deleted source file    -> DELETE from destination
-   - Deleted source dir     -> DELETE from destination
 *
- - Images:
-   - JPG / JPEG / PNG / GIF -> WebP
-   - Width max: 800px (comics/comic) / 600px (others)
-   - WebP quality: 85
 *
- - SEO naming:
-   - comics/1.jpg       -> comics/001-life-with-cats.webp
-   - thumbnails/1.jpg   -> thumbnails/001-life-with-cats.webp
 *
- - PDFs:
-   - PDF -> Linearized PDF (via qpdf on the fly, or copied as-is if qpdf is unavailable)
 *
- - Change detection:
-   - Uses manifest at _site/assets/.sync-assets/manifest.json when valid
-   - Falls back to content/existence checks when manifest is missing or invalid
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
const DEST_DIR = "./public/media/";
const MANIFEST_PATH = path.resolve("_site/assets/.sync-assets/manifest.json");

if (!SRC_DIR) {
  console.error("[ERROR] SRC_DIR is not set in environment.");
  process.exit(1);
}

const ENABLE_SEO_RENAMING = true;

const COMICS_JSON_PATH = path.join(__dirname, "../src/_data/comics.json");

const TARGET_FOLDERS_FOR_RENAMING = ["comics", "thumbnails"];

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif"];

const WEBP_OPTIONS = {
  quality: 85,
};

const MAX_WIDTH_COMIC = 800;
const MAX_WIDTH_DEFAULT = 600;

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

function normalizeRelPath(filePath) {
  return filePath.split(path.sep).join("/");
}

function getImageMaxWidth(currentSrcDir) {
  const parentFolder = path.basename(currentSrcDir);
  return parentFolder === "comics" || parentFolder === "comic"
    ? MAX_WIDTH_COMIC
    : MAX_WIDTH_DEFAULT;
}

function getProcessorId(fileName, currentSrcDir, qpdfAvailable) {
  if (isImage(fileName)) {
    const maxWidth = getImageMaxWidth(currentSrcDir);
    return `sharp-webp:q=${WEBP_OPTIONS.quality}:w=${maxWidth}`;
  }

  if (isPdf(fileName)) {
    return qpdfAvailable ? "qpdf-linearize:v1" : "pdf-copy-raw:v1";
  }

  return "file-copy:v1";
}

/**
- Checks whether a file corresponds to a published comic.
- Non-comic files or comics without `"published": false` return true.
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

  if (comicInfo && comicInfo.published === false) {
    return false;
  }

  return true;
}

/**
- Get the SEO base filename for an image.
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
// QPDF AVAILABILITY CHECK
// ============================================================

async function checkQpdfAvailable() {
  try {
    await execFileAsync("qpdf", ["--version"]);
    return true;
  } catch {
    console.warn(
      "[WARN] qpdf is not available. PDFs will be copied without linearization.",
    );
    return false;
  }
}

// ============================================================
// MANIFEST LOAD & ATOMIC SAVE
// ============================================================

function loadManifest(manifestPath) {
  if (!fs.existsSync(manifestPath)) {
    return { entries: {}, hasValidManifest: false };
  }

  try {
    const raw = fs.readFileSync(manifestPath, "utf-8");
    const parsed = JSON.parse(raw);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.files ||
      typeof parsed.files !== "object"
    ) {
      console.warn(
        `[WARN] Manifest at ${manifestPath} is invalid. Falling back to default comparison.`,
      );
      return { entries: {}, hasValidManifest: false };
    }

    return { entries: parsed.files, hasValidManifest: true };
  } catch (err) {
    console.warn(
      `[WARN] Failed to parse manifest at ${manifestPath} (${err.message}). Falling back to default comparison.`,
    );
    return { entries: {}, hasValidManifest: false };
  }
}

function writeManifestAtomic(manifestPath, filesMap) {
  const dir = path.dirname(manifestPath);
  fs.mkdirSync(dir, { recursive: true });

  const tempPath = `${manifestPath}.tmp.${process.pid}`;
  const payload = JSON.stringify(
    {
      version: 1,
      updatedAt: new Date().toISOString(),
      files: filesMap,
    },
    null,
    2,
  );

  try {
    fs.writeFileSync(tempPath, payload, "utf-8");
    fs.renameSync(tempPath, manifestPath);
  } catch (err) {
    if (fs.existsSync(tempPath)) {
      fs.rmSync(tempPath, { force: true });
    }
    throw err;
  }
}

// ============================================================
// IMAGE SYNC
// ============================================================

async function writeImageToDest(srcPath, destPath, currentSrcDir) {
  const maxWidth = getImageMaxWidth(currentSrcDir);

  const outputBuffer = await sharp(srcPath, {
    animated: isGif(srcPath),
  })
    .resize({
      width: maxWidth,
      withoutEnlargement: true,
    })
    .webp(WEBP_OPTIONS)
    .toBuffer();

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, outputBuffer);
  return outputBuffer;
}

async function syncImageWithManifest(
  srcPath,
  destPath,
  currentSrcDir,
  prevEntry,
  sourceHash,
  processorId,
) {
  const destExists = fs.existsSync(destPath);
  const canSkip =
    prevEntry &&
    prevEntry.sourceHash === sourceHash &&
    prevEntry.processor === processorId &&
    destExists;

  if (canSkip) {
    console.log(`SKIP (Image)   ${srcPath}`);
    return;
  }

  const actionLabel = !destExists
    ? "ADD IMAGE"
    : prevEntry && prevEntry.processor !== processorId
      ? "REPROCESS IMAGE"
      : "UPDATE IMAGE";

  console.log(`${actionLabel.padEnd(15)} ${srcPath} -> ${destPath}`);
  await writeImageToDest(srcPath, destPath, currentSrcDir);
}

async function syncImageFallback(srcPath, destPath, currentSrcDir) {
  const maxWidth = getImageMaxWidth(currentSrcDir);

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
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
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
// PDF SYNC
// ============================================================

async function writePdfToDest(srcPath, destPath, qpdfAvailable, isUpdate) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  if (!qpdfAvailable) {
    const label = isUpdate ? "UPDATE PDF" : "ADD PDF";
    console.log(`${label.padEnd(15)} ${srcPath} -> ${destPath} (raw copy)`);
    fs.copyFileSync(srcPath, destPath);
    return;
  }

  const tempOutputPath = `${destPath}.tmp.${process.pid}`;

  try {
    await execFileAsync("qpdf", ["--linearize", srcPath, tempOutputPath]);
    const label = isUpdate ? "UPDATE PDF" : "ADD PDF";
    console.log(`${label.padEnd(15)} ${srcPath} -> ${destPath}`);
    fs.renameSync(tempOutputPath, destPath);
  } catch (err) {
    if (fs.existsSync(tempOutputPath)) {
      fs.rmSync(tempOutputPath, { force: true });
    }
    throw new Error(`Failed to linearize PDF (${srcPath}): ${err.message}`, {
      cause: err,
    });
  }
}

async function syncPdfWithManifest(
  srcPath,
  destPath,
  prevEntry,
  sourceHash,
  processorId,
  qpdfAvailable,
) {
  const destExists = fs.existsSync(destPath);
  const hashMatches = prevEntry && prevEntry.sourceHash === sourceHash;
  const processorMatches = prevEntry && prevEntry.processor === processorId;

  if (hashMatches && processorMatches && destExists) {
    console.log(`SKIP (PDF)     ${srcPath}`);
    return;
  }

  const isUpdate = destExists;
  await writePdfToDest(srcPath, destPath, qpdfAvailable, isUpdate);
}

async function syncPdfFallback(srcPath, destPath, qpdfAvailable) {
  const isUpdate = fs.existsSync(destPath);
  await writePdfToDest(srcPath, destPath, qpdfAvailable, isUpdate);
}

// ============================================================
// NORMAL FILE SYNC
// ============================================================

async function syncFileWithManifest(
  srcPath,
  destPath,
  prevEntry,
  sourceHash,
  processorId,
) {
  const destExists = fs.existsSync(destPath);
  const canSkip =
    prevEntry &&
    prevEntry.sourceHash === sourceHash &&
    prevEntry.processor === processorId &&
    destExists;

  if (canSkip) {
    console.log(`SKIP (File)    ${srcPath}`);
    return;
  }

  const label = destExists ? "UPDATE FILE" : "ADD FILE";
  console.log(`${label.padEnd(15)} ${srcPath} -> ${destPath}`);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
}

async function syncFileFallback(srcPath, destPath) {
  if (!fs.existsSync(destPath)) {
    console.log(`ADD FILE       ${srcPath} -> ${destPath}`);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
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

async function processDirectory(currentSrcDir, currentDestDir, ctx) {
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
      await processDirectory(srcPath, destDirPath, ctx);
      continue;
    }

    // Skip unpublished comics
    if (!isComicPublished(entry.name, currentSrcDir)) {
      console.log(`SKIP (Unpublished) ${srcPath}`);
      continue;
    }

    const destFileName = getDestinationFileName(entry.name, currentSrcDir);
    const destPath = path.join(currentDestDir, destFileName);

    const srcRelPath = normalizeRelPath(path.relative(SRC_DIR, srcPath));
    const destRelPath = normalizeRelPath(path.relative(DEST_DIR, destPath));
    const processorId = getProcessorId(
      entry.name,
      currentSrcDir,
      ctx.qpdfAvailable,
    );
    const prevEntry = ctx.prevManifestEntries[srcRelPath];

    const sourceHash = await hashFile(srcPath);

    if (ctx.hasValidManifest) {
      if (isImage(entry.name)) {
        await syncImageWithManifest(
          srcPath,
          destPath,
          currentSrcDir,
          prevEntry,
          sourceHash,
          processorId,
        );
      } else if (isPdf(entry.name)) {
        await syncPdfWithManifest(
          srcPath,
          destPath,
          prevEntry,
          sourceHash,
          processorId,
          ctx.qpdfAvailable,
        );
      } else {
        await syncFileWithManifest(
          srcPath,
          destPath,
          prevEntry,
          sourceHash,
          processorId,
        );
      }
    } else if (isImage(entry.name)) {
      await syncImageFallback(srcPath, destPath, currentSrcDir);
    } else if (isPdf(entry.name)) {
      await syncPdfFallback(srcPath, destPath, ctx.qpdfAvailable);
    } else {
      await syncFileFallback(srcPath, destPath);
    }

    ctx.nextManifestEntries[srcRelPath] = {
      srcPath: srcRelPath,
      destPath: destRelPath,
      sourceHash,
      processor: processorId,
    };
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

  const qpdfAvailable = await checkQpdfAvailable();
  const { entries: prevManifestEntries, hasValidManifest } =
    loadManifest(MANIFEST_PATH);

  const ctx = {
    qpdfAvailable,
    hasValidManifest,
    prevManifestEntries,
    nextManifestEntries: {},
  };

  await processDirectory(SRC_DIR, DEST_DIR, ctx);

  writeManifestAtomic(MANIFEST_PATH, ctx.nextManifestEntries);

  console.log("\nAsset sync complete.");
} catch (err) {
  console.error("\nAsset sync failed:");
  console.error(err);
  process.exit(1);
}
