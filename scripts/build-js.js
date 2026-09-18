// Fingerprinting and minification of js files

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { minify } = require("terser");

const SOURCE_DIR = path.resolve("src/assets/js");
const OUTPUT_DIR = path.resolve("_site/assets/js");
const EXCLUDED_FILES = new Set(["modules/unused-utils.js"]);

function getJsFilesRecursively(dir, rootDir = dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getJsFilesRecursively(fullPath, rootDir));
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      results.push(path.relative(rootDir, fullPath));
    }
  }

  return results;
}

async function build() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`JS source directory not found: ${SOURCE_DIR}`);
  }

  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const files = getJsFilesRecursively(SOURCE_DIR).filter(
    (file) => !EXCLUDED_FILES.has(file.replace(/\\/g, "/")),
  );

  for (const relFile of files) {
    const fullSourcePath = path.join(SOURCE_DIR, relFile);
    const source = fs.readFileSync(fullSourcePath, "utf8");

    const result = await minify(source, {
      compress: true,
      mangle: true,
      format: {
        comments: false,
      },
    });

    if (!result.code) {
      throw new Error(`Terser produced no output for ${relFile}`);
    }

    const hash = crypto
      .createHash("sha256")
      .update(result.code)
      .digest("hex")
      .slice(0, 8);

    const dirName = path.dirname(relFile);
    const baseName = path.basename(relFile, ".js");
    const outputFileName = `${baseName}.${hash}.js`;

    const targetDir = path.join(OUTPUT_DIR, dirName);
    fs.mkdirSync(targetDir, { recursive: true });

    fs.writeFileSync(path.join(targetDir, outputFileName), result.code);

    const logPath = path.posix.join(
      "js",
      dirName === "." ? "" : dirName,
      outputFileName,
    );
    
    const initialSize = Buffer.byteLength(source, "utf8");
    const minifiedSize = Buffer.byteLength(result.code, "utf8");

    console.log(
      `JS: ${relFile.replace(/\\/g, "/")} → ${logPath} | ${initialSize} B → ${minifiedSize} B`,
    );
  }
}

build().catch((error) => {
  console.error("\nJS build failed:");
  console.error(error);
  process.exit(1);
});
