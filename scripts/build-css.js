// Fingerprinting and minification of css files

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { transform } = require("lightningcss");

const SOURCE_DIR = path.resolve("src/assets/css");
const OUTPUT_DIR = path.resolve("_site/assets/css");

function build() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`CSS source directory not found: ${SOURCE_DIR}`);
  }

  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const files = fs
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".css"));

  for (const { name: file } of files) {
    const source = fs.readFileSync(path.join(SOURCE_DIR, file));

    const { code } = transform({
      filename: file,
      code: source,
      minify: true,
      sourceMap: false,
    });

    const hash = crypto
      .createHash("sha256")
      .update(code)
      .digest("hex")
      .slice(0, 8);

    const baseName = path.basename(file, ".css");
    const outputFile = `${baseName}.${hash}.css`;

    fs.writeFileSync(
      path.join(OUTPUT_DIR, outputFile),
      code
    );

    console.log(`CSS: ${file} → assets/css/${outputFile}`);
  }
}

try {
  build();
} catch (error) {
  console.error("\nCSS build failed:");
  console.error(error);
  process.exit(1);
}