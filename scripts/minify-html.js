// Minify html

const fs = require("fs");
const path = require("path");
const { minify } = require("html-minifier-terser");

const SITE_DIR = path.resolve("_site");

async function minifyHTML() {
  if (!fs.existsSync(SITE_DIR)) {
    throw new Error(`Site directory not found: ${SITE_DIR}`);
  }

  const htmlFiles = [];

  function findHTMLFiles(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        findHTMLFiles(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".html")) {
        htmlFiles.push(fullPath);
      }
    }
  }

  findHTMLFiles(SITE_DIR);

  for (const filePath of htmlFiles) {
    const original = fs.readFileSync(filePath, "utf8");

    const minified = await minify(original, {
      collapseWhitespace: true,
      conservativeCollapse: true,

      removeComments: true,

      removeRedundantAttributes: true,
      removeEmptyAttributes: true,

      useShortDoctype: true,

    //   minifyCSS: true,
    //   minifyJS: true,
    });

    fs.writeFileSync(filePath, minified, "utf8");

    const originalSize = Buffer.byteLength(original);
    const minifiedSize = Buffer.byteLength(minified);
    const saved = originalSize - minifiedSize;
    const percentage =
      originalSize > 0 ? ((saved / originalSize) * 100).toFixed(1) : "0.0";

    console.log(
      `HTML: ${path.relative(SITE_DIR, filePath)} → ` +
        `${formatBytes(originalSize)} → ${formatBytes(minifiedSize)} ` +
        `(${percentage}% smaller)`,
    );
  }

  console.log(`\nMinified ${htmlFiles.length} HTML file(s).`);
}

function formatBytes(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  return `${(bytes / 1024).toFixed(1)} KB`;
}

minifyHTML().catch((error) => {
  console.error("\nHTML minification failed:");
  console.error(error);
  process.exit(1);
});