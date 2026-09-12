const fs = require("fs");
const path = require("path");
const { EleventyRenderPlugin } = require("@11ty/eleventy");

const SITE_DIR = path.resolve("_site");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(EleventyRenderPlugin);

  eleventyConfig.addPassthroughCopy({
    "public/": "/",
  });

  eleventyConfig.addWatchTarget("./src/assets/css");

  eleventyConfig.addFilter("seoImageName", (comic) => {
    if (!comic?.title) return "";

    const safeTitle = comic.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");

    return `${String(comic.number).padStart(3, "0")}_${safeTitle}`;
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
    const filePath = path.join(SITE_DIR, url.replace(/^\/+/, ""));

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
