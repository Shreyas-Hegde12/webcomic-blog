import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { minify as minifyHtml } from "html-minifier-terser";

const ROOT = process.cwd();

const ASSETS_SOURCE_DIR = path.resolve(ROOT, "src/assets");
const CSS_SOURCE_DIR = path.resolve(ASSETS_SOURCE_DIR, "css");
const JS_SOURCE_DIR = path.resolve(ASSETS_SOURCE_DIR, "js");

const SITE_DIR = path.resolve(ROOT, "_site");
const OUTPUT_DIR = path.resolve(SITE_DIR, "assets");
const VITE_DIR = path.resolve(OUTPUT_DIR, ".vite");
const MANIFEST_PATH = path.resolve(VITE_DIR, "manifest.json");

const EXCLUDED_JS = new Set(["modules/unused-utils.js"]);
const isDevelopment = process.env.ELEVENTY_ENV === "development";

function normalizePath(value) {
  return value.split(path.sep).join("/");
}

function getJsFilesRecursively(directory, rootDirectory = directory) {
  const results = [];

  for (const entry of fs.readdirSync(directory, {
    withFileTypes: true,
  })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      results.push(...getJsFilesRecursively(fullPath, rootDirectory));
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(".js")) {
      results.push(normalizePath(path.relative(rootDirectory, fullPath)));
    }
  }

  return results;
}

function getJsInputs() {
  const files = getJsFilesRecursively(JS_SOURCE_DIR);
  const importedFiles = new Set();

  for (const relativePath of files) {
    const sourcePath = path.resolve(JS_SOURCE_DIR, relativePath);
    const source = fs.readFileSync(sourcePath, "utf8");

    const importRegex =
      /(?:import\s+(?:[\s\S]*?\s+from\s+)?|export\s+(?:[\s\S]*?\s+from\s+))["'](\.[^"']+\.js)["']/g;

    for (const match of source.matchAll(importRegex)) {
      const importerDir = path.posix.dirname(relativePath);
      const importedPath = normalizePath(
        path.posix.normalize(path.posix.join(importerDir, match[1])),
      );

      importedFiles.add(importedPath);
    }
  }

  return Object.fromEntries(
    files
      .filter((relativePath) => !importedFiles.has(relativePath))
      .filter((relativePath) => !EXCLUDED_JS.has(relativePath))
      .map((relativePath) => [
        `js/${relativePath.slice(0, -".js".length)}`,
        path.resolve(JS_SOURCE_DIR, relativePath),
      ]),
  );
}

function getCssFilesRecursively(directory, rootDirectory = directory) {
  const results = [];

  for (const entry of fs.readdirSync(directory, {
    withFileTypes: true,
  })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      results.push(...getCssFilesRecursively(fullPath, rootDirectory));
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(".css")) {
      results.push(normalizePath(path.relative(rootDirectory, fullPath)));
    }
  }

  return results;
}

function getCssInputs() {
  return Object.fromEntries(
    getCssFilesRecursively(CSS_SOURCE_DIR).map((relativePath) => [
      `css/${relativePath.slice(0, -".css".length)}`,
      path.resolve(CSS_SOURCE_DIR, relativePath),
    ]),
  );
}

function cleanManagedOutput() {
  fs.rmSync(path.resolve(OUTPUT_DIR, "css"), {
    recursive: true,
    force: true,
  });

  fs.rmSync(path.resolve(OUTPUT_DIR, "js"), {
    recursive: true,
    force: true,
  });

  fs.rmSync(VITE_DIR, {
    recursive: true,
    force: true,
  });

  fs.mkdirSync(path.resolve(OUTPUT_DIR, "css"), {
    recursive: true,
  });

  fs.mkdirSync(path.resolve(OUTPUT_DIR, "js"), {
    recursive: true,
  });
}

async function minifyGeneratedHtml() {
  if (!fs.existsSync(SITE_DIR)) {
    throw new Error(`Site directory not found: ${SITE_DIR}`);
  }

  const htmlFiles = [];

  function findHTMLFiles(directory) {
    for (const entry of fs.readdirSync(directory, {
      withFileTypes: true,
    })) {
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

    const minified = await minifyHtml(original, {
      collapseWhitespace: true,
      conservativeCollapse: true,
      removeComments: true,
      removeRedundantAttributes: true,
      removeEmptyAttributes: true,
      useShortDoctype: true,
      minifyCSS: true,
      minifyJS: false,
    });

    fs.writeFileSync(filePath, minified, "utf8");

    const originalSize = Buffer.byteLength(original, "utf8");
    const minifiedSize = Buffer.byteLength(minified, "utf8");
    const saved = originalSize - minifiedSize;

    const percentage =
      originalSize > 0 ? ((saved / originalSize) * 100).toFixed(1) : "0.0";

    console.log(
      `HTML: ${path.relative(SITE_DIR, filePath)} → ${originalSize} B → ${minifiedSize} B (${percentage}% smaller)`,
    );
  }

  console.log(`\nMinified ${htmlFiles.length} HTML file(s).`);
}

function finalizeSitePlugin() {
  return {
    name: "finalize-site",
    apply: "build",

    async writeBundle() {
      if (isDevelopment || this.meta.watchMode) {
        return;
      }

      if (!fs.existsSync(MANIFEST_PATH)) {
        throw new Error(`Vite manifest not found: ${MANIFEST_PATH}`);
      }

      console.log(`Vite manifest: ${MANIFEST_PATH}`);

      execSync("eleventy", {
        cwd: ROOT,
        stdio: "inherit",
        env: {
          ...process.env,
          ELEVENTY_ENV: "production",
        },
      });

      await minifyGeneratedHtml();
    },
  };
}

export default defineConfig({
  root: ROOT,

  publicDir: false,

  plugins: [
    tailwindcss(),

    {
      name: "clean-managed-output",

      buildStart() {
        if (!this.meta.watchMode || process.env.VITE_CLEAN_ASSETS === "true") {
          cleanManagedOutput();
        }
      },
    },

    finalizeSitePlugin(),
  ],

  build: {
    outDir: OUTPUT_DIR,
    emptyOutDir: false,

    manifest: isDevelopment ? false : ".vite/manifest.json",

    minify: isDevelopment ? false : true,

    cssMinify: isDevelopment ? false : "lightningcss",

    cssCodeSplit: true,

    sourcemap: false,

    rolldownOptions: {
      input: {
        ...getCssInputs(),
        ...getJsInputs(),
      },

      output: {
        hashCharacters: "hex",

        entryFileNames: isDevelopment ? "[name].js" : "[name].[hash:8].js",

        chunkFileNames: isDevelopment
          ? "js/[name].js"
          : "js/[name].[hash:8].js",

        assetFileNames: isDevelopment
          ? "[name][extname]"
          : "[name].[hash:8][extname]",
      },
    },
  },
});
