// Fingerprinting and minification of js files

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { minify } = require("terser");

const SOURCE_DIR = path.resolve("src/js");
const OUTPUT_DIR = path.resolve("_site/js");

async function build() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`JS source directory not found: ${SOURCE_DIR}`);
  }

  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const files = fs
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".js"));

  for (const { name: file } of files) {
    const source = fs.readFileSync(
      path.join(SOURCE_DIR, file),
      "utf8"
    );

    const result = await minify(source, {
      compress: true,
      mangle: true,
      format: {
        comments: false,
      },
    });

    if (!result.code) {
      throw new Error(`Terser produced no output for ${file}`);
    }

    const hash = crypto
      .createHash("sha256")
      .update(result.code)
      .digest("hex")
      .slice(0, 8);

    const baseName = path.basename(file, ".js");
    const outputFile = `${baseName}.${hash}.js`;

    fs.writeFileSync(
      path.join(OUTPUT_DIR, outputFile),
      result.code
    );

    console.log(`JS: ${file} → js/${outputFile}`);
  }
}

build().catch((error) => {
  console.error("\nJS build failed:");
  console.error(error);
  process.exit(1);
});