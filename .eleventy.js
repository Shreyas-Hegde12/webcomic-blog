import fs from "node:fs";
import path from "node:path";

import { EleventyRenderPlugin } from "@11ty/eleventy";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

const SITE_DIR = path.resolve("_site");

const isDevelopment = process.env.ELEVENTY_ENV === "development";

const VITE_MANIFEST = path.resolve(
  SITE_DIR,
  "assets/.vite/manifest.json",
);

let viteManifestCache = null;

function getViteManifest() {
  if (viteManifestCache) {
    return viteManifestCache;
  }

  if (!fs.existsSync(VITE_MANIFEST)) {
    throw new Error(`Vite manifest not found: ${VITE_MANIFEST}`);
  }

  viteManifestCache = JSON.parse(
    fs.readFileSync(VITE_MANIFEST, "utf8"),
  );

  return viteManifestCache;
}

function normalizeAssetPath(filename) {
  return String(filename)
    .replace(/^[\\/]+/, "")
    .split(path.sep)
    .join("/");
}

function getManifestKey(filename) {
  const cleanPath = normalizeAssetPath(filename);
  const ext = path.extname(cleanPath).slice(1);

  return path.posix.join("src/assets", ext, cleanPath);
}

export default function (eleventyConfig) {
  eleventyConfig.addGlobalData("isDevelopment", isDevelopment);

  eleventyConfig.addPlugin(EleventyRenderPlugin);

  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    widths: [360, 600, 800],
    formats: ["webp"],

    outputDir: "./_site/media/",
    urlPath: "/media/",

    filenameFormat: function (id, src, width, format) {
      const parsed = path.parse(src);

      const relativePath = path.relative(
        path.resolve("src/media"),
        path.dirname(src),
      );

      const directory =
        relativePath && relativePath !== "."
          ? relativePath + path.sep
          : "";

      return `${directory}${parsed.name}-w${width}.${format}`;
    },

    sharpOptions: {
      animated: true,
    },

    htmlOptions: {
      imgAttributes: {
        loading: "lazy",
        decoding: "async",
        sizes: "auto",
      },
    },
  });

  eleventyConfig.addPassthroughCopy({
    "public/": "/",
  });

  eleventyConfig.addFilter("assetUrl", (filename) => {
    const cleanPath = normalizeAssetPath(filename);

    const ext = path.extname(cleanPath).slice(1);

    if (isDevelopment) {
      return path.posix.join("/assets", ext, cleanPath);
    }

    const manifest = getViteManifest();

    const manifestKey = getManifestKey(filename);

    const entry = manifest[manifestKey];

    if (!entry || !entry.file) {
      throw new Error(
        `Vite asset not found in manifest: ${manifestKey}`,
      );
    }

    return path.posix.join("/assets", entry.file);
  });

  eleventyConfig.addFilter("assetContent", (url) => {
    const cleanPath = normalizeAssetPath(url);

    const filePath = path.resolve(SITE_DIR, cleanPath);

    const relativePath = path.relative(SITE_DIR, filePath);

    if (
      relativePath.startsWith("..") ||
      path.isAbsolute(relativePath)
    ) {
      throw new Error(`Invalid asset path: ${url}`);
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`Asset file not found: ${filePath}`);
    }

    return fs.readFileSync(filePath, "utf8");
  });

  eleventyConfig.addFilter("seoImageName", (comic) => {
    if (!comic?.title) {
      return "";
    }

    const safeTitle = comic.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    return `${String(comic.number).padStart(3, "0")}-${safeTitle}`;
  });

  eleventyConfig.setLiquidOptions({
    dynamicPartials: true,
  });

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
}