// CSS build: Tailwind + production fingerprinting/minification

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const postcss = require("postcss");
const tailwindcss = require("@tailwindcss/postcss");
const { transform } = require("lightningcss");

const SOURCE_DIR = path.resolve("src/assets/css");
const OUTPUT_DIR = path.resolve("_site/assets/css");

const isDevelopment = process.env.ELEVENTY_ENV === "development";

async function build() {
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

    const initialSize = source.length;

    // Tailwind
    const { css } = await postcss([tailwindcss()]).process(source, {
      from: path.join(SOURCE_DIR, file),
    });

    const afterTailwindSize = Buffer.byteLength(css, "utf8");

    const baseName = path.basename(file, ".css");

    // Development: dump Tailwind output directly
    if (isDevelopment) {
      const outputFile = `${baseName}.css`;

      fs.writeFileSync(path.join(OUTPUT_DIR, outputFile), css);

      console.log(
        `CSS: ${file} | ${initialSize} B → Tailwind: ${afterTailwindSize} B`,
      );
      continue;
    }

    // Production: minify + fingerprint
    const { code } = transform({
      filename: file,
      code: Buffer.from(css),
      minify: true,
      sourceMap: false,
    });

    const hash = crypto
      .createHash("sha256")
      .update(code)
      .digest("hex")
      .slice(0, 8);

    const outputFile = `${baseName}.${hash}.css`;

    fs.writeFileSync(path.join(OUTPUT_DIR, outputFile), code);

    const finalSize = code.length;

    console.log(
      `CSS: ${file} | ${initialSize} B → Tailwind: ${afterTailwindSize} B → Final: ${finalSize} B`,
    );
  }
}

build().catch((error) => {
  console.error("\nCSS build failed:");
  console.error(error);
  process.exit(1);
});
