import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";

import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { minify as minifyJs } from "terser";
import { minify as minifyHtml } from "html-minifier-terser";

const ROOT = process.cwd();

const ASSETS_SOURCE_DIR = path.resolve(ROOT, "src/assets");

const CSS_SOURCE_DIR = path.resolve(ASSETS_SOURCE_DIR, "css");

const JS_SOURCE_DIR = path.resolve(ASSETS_SOURCE_DIR, "js");

const SITE_DIR = path.resolve(ROOT, "_site");

const OUTPUT_DIR = path.resolve(SITE_DIR, "assets");

const JS_OUTPUT_DIR = path.resolve(OUTPUT_DIR, "js");

const VITE_DIR = path.resolve(OUTPUT_DIR, ".vite");

const MANIFEST_PATH = path.resolve(VITE_DIR, "manifest.json");

const EXCLUDED_JS = new Set(["modules/unused-utils.js"]);

const isDevelopment = process.env.ELEVENTY_ENV === "development";

/*
 * Vite/Rolldown uses this for asset names.
 * JS is handled independently below and never enters
 * the Rolldown module graph.
 */

function normalizePath(value) {
  return value.split(path.sep).join("/");
}

function hashContent(content) {
  return crypto.createHash("sha256").update(content).digest("hex").slice(0, 8);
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

function getCssFiles() {
  return fs
    .readdirSync(CSS_SOURCE_DIR, {
      withFileTypes: true,
    })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".css"))
    .map((entry) => entry.name);
}

function getCssInputs() {
  return Object.fromEntries(
    getCssFiles().map((fileName) => [
      `css/${fileName.slice(0, -".css".length)}`,
      path.resolve(CSS_SOURCE_DIR, fileName),
    ]),
  );
}

function cleanManagedOutput() {
  fs.rmSync(path.resolve(OUTPUT_DIR, "css"), {
    recursive: true,
    force: true,
  });

  fs.rmSync(JS_OUTPUT_DIR, {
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

  fs.mkdirSync(JS_OUTPUT_DIR, {
    recursive: true,
  });
}

/*
 * JS is deliberately NOT a Vite/Rolldown input.
 *
 * Each source file is:
 *   1. read independently
 *   2. minified independently by Terser
 *   3. hashed independently
 *   4. emitted independently
 *
 * This preserves classic-script behavior and cross-script globals.
 */

function classicJsAssetsPlugin() {
  const jsManifest = {};

  return {
    name: "classic-js-assets",

    buildStart() {
      const files = getJsFilesRecursively(JS_SOURCE_DIR);

      for (const relativePath of files) {
        this.addWatchFile(path.resolve(JS_SOURCE_DIR, relativePath));
      }

      /*
       * In a normal production build, clean JS output.
       *
       * For the initial development build, also clean it.
       *
       * During a Vite watch rebuild, clean it so removed/renamed
       * source files cannot leave stale fingerprinted files behind.
       */
      if (
        !this.meta.watchMode ||
        process.env.VITE_CLEAN_ASSETS === "true" ||
        this.meta.watchMode
      ) {
        fs.rmSync(JS_OUTPUT_DIR, {
          recursive: true,
          force: true,
        });

        fs.mkdirSync(JS_OUTPUT_DIR, {
          recursive: true,
        });
      }
    },

    async generateBundle() {
      for (const key of Object.keys(jsManifest)) {
        delete jsManifest[key];
      }

      const files = getJsFilesRecursively(JS_SOURCE_DIR);

      for (const relativePath of files) {
        if (EXCLUDED_JS.has(relativePath)) {
          continue;
        }

        const sourcePath = path.resolve(JS_SOURCE_DIR, relativePath);

        const source = fs.readFileSync(sourcePath, "utf8");

        /*
         * Exactly the old build-js.js behavior:
         *
         * - compress
         * - mangle
         * - remove comments
         * - classic script, NOT ES module
         */
        const result = await minifyJs(source, {
          compress: true,
          mangle: true,
          module: false,

          format: {
            comments: false,
          },
        });

        if (!result.code) {
          throw new Error(`Terser produced no output for ${relativePath}`);
        }

        const hash = isDevelopment ? "" : `.${hashContent(result.code)}`;

        const directory = path.posix.dirname(relativePath);

        const baseName = path.posix.basename(relativePath, ".js");

        const outputFileName =
          directory === "."
            ? `js/${baseName}${hash}.js`
            : `js/${directory}/${baseName}${hash}.js`;

        this.emitFile({
          type: "asset",
          fileName: outputFileName,
          source: result.code,
        });

        jsManifest[`src/assets/js/${relativePath}`] = {
          file: outputFileName,
        };

        const initialSize = Buffer.byteLength(source, "utf8");

        const minifiedSize = Buffer.byteLength(result.code, "utf8");

        console.log(
          `JS: ${relativePath} → ${outputFileName} | ${initialSize} B → ${minifiedSize} B`,
        );
      }
    },

    getManifest() {
      return jsManifest;
    },
  };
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
      `HTML: ${path.relative(SITE_DIR, filePath)} → ${formatBytes(
        originalSize,
      )} → ${formatBytes(minifiedSize)} (${percentage}% smaller)`,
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

/*
 * After Vite has written its CSS assets and manifest:
 *
 *   Vite CSS
 *      ↓
 *   Vite manifest
 *      ↓
 *   add our independent JS entries
 *      ↓
 *   Eleventy
 *      ↓
 *   HTML minification
 */
function finalizeSitePlugin(classicJsAssets) {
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

      const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));

      /*
       * Add independently-built classic JS assets
       * to Vite's manifest.
       */
      Object.assign(manifest, classicJsAssets.getManifest());

      fs.writeFileSync(
        MANIFEST_PATH,
        JSON.stringify(manifest, null, 2),
        "utf8",
      );

      console.log(`Vite manifest: ${MANIFEST_PATH}`);

      /*
       * Windows-safe:
       * invoke Eleventy's executable through the shell
       * instead of spawning npm.cmd directly.
       */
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

const classicJsAssets = classicJsAssetsPlugin();

export default defineConfig({
  root: ROOT,

  /*
   * public/ remains owned by Eleventy.
   */
  publicDir: false,

  plugins: [
    tailwindcss(),

    {
      name: "clean-managed-output",

      buildStart() {
        /*
         * Production build:
         * clean managed asset directories.
         *
         * Initial development build:
         * clean them as requested by dev:assets:init.
         */
        if (!this.meta.watchMode || process.env.VITE_CLEAN_ASSETS === "true") {
          cleanManagedOutput();
        }
      },
    },

    classicJsAssets,

    finalizeSitePlugin(classicJsAssets),
  ],

  build: {
    outDir: OUTPUT_DIR,

    /*
     * Do NOT let Vite remove the entire _site/assets directory.
     * Eleventy also owns parts of _site.
     */
    emptyOutDir: false,

    /*
     * Vite generates the CSS portion of the manifest.
     * The JS plugin adds its own entries afterward.
     */
    manifest: isDevelopment ? false : ".vite/manifest.json",

    /*
     * JS is not sent through Rolldown.
     * classicJsAssetsPlugin handles it.
     */
    minify: false,

    /*
     * CSS production minification.
     */
    cssMinify: isDevelopment ? false : "lightningcss",

    cssCodeSplit: true,

    sourcemap: false,

    /*
     * CSS is the ONLY build input.
     *
     * JS files intentionally do not appear here.
     */
    rolldownOptions: {
      input: getCssInputs(),

      output: {
        hashCharacters: "hex",

        assetFileNames: isDevelopment
          ? "[name][extname]"
          : "[name].[hash:8][extname]",
      },
    },
  },
});
