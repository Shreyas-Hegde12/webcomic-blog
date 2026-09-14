const fs = require("fs");
const path = require("path");
const { EleventyRenderPlugin } = require("@11ty/eleventy");
const { eleventyImageTransformPlugin } = require("@11ty/eleventy-img");

const SITE_DIR = path.resolve("_site");
const isDevelopment = process.env.ELEVENTY_ENV === "development";

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(EleventyRenderPlugin);

  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    widths: [360, 600, 800],
    formats: ["webp"],

    outputDir: "./_site/media/",
    urlPath: "/media/",

    filenameFormat: function (id, src, width, format) {
      const parsed = path.parse(src);

      // Get the path relative to src/media
      const relativePath = path.relative(
        path.resolve("src/media"),
        path.dirname(src),
      );

      const directory =
        relativePath && relativePath !== "." ? relativePath + path.sep : "";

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

  if (isDevelopment) {
    eleventyConfig.addPassthroughCopy({
      "src/assets/js": "/assets/js",
      "src/assets/css": "/assets/css",
    });

    eleventyConfig.addWatchTarget("./src/assets/css");
    eleventyConfig.addWatchTarget("./src/assets/js");
  }

  eleventyConfig.addFilter("seoImageName", (comic) => {
    if (!comic?.title) return "";

    const safeTitle = comic.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    return `${String(comic.number).padStart(3, "0")}-${safeTitle}`;
  });

  eleventyConfig.addFilter("assetUrl", (filename) => {
    const ext = path.extname(filename).slice(1);
    const cleanPath = filename.replace(/^\/+/, "");
    const subDir = path.dirname(cleanPath);
    const baseName = path.basename(cleanPath, `.${ext}`);

    const assetDir = path.join(
      SITE_DIR,
      "assets",
      ext,
      subDir === "." ? "" : subDir,
    );

    if (isDevelopment) {
      return `/assets/${ext}/${filename}`;
    }

    if (!fs.existsSync(assetDir)) {
      throw new Error(`Asset directory not found: ${assetDir}`);
    }

    const match = fs
      .readdirSync(assetDir)
      .find(
        (file) => file.startsWith(`${baseName}.`) && file.endsWith(`.${ext}`),
      );

    if (!match) {
      throw new Error(`Hashed asset not found: ${filename}`);
    }

    return path.posix.join("/assets", ext, subDir === "." ? "" : subDir, match);
  });

  eleventyConfig.addFilter("assetContent", (url) => {
    const cleanPath = url.replace(/^\/+/, "");

    const filePath = isDevelopment
      ? path.join("src", cleanPath)
      : path.join(SITE_DIR, cleanPath);

    if (!fs.existsSync(filePath)) {
      throw new Error(`Asset file not found: ${filePath}`);
    }

    return fs.readFileSync(filePath, "utf8");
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
};
