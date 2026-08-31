const { EleventyRenderPlugin } = require("@11ty/eleventy");

module.exports = function (eleventyConfig) {
  // Core Plugins & Assets
  eleventyConfig.addPlugin(EleventyRenderPlugin);

  // Copy static assets to build output
  eleventyConfig.addPassthroughCopy({
    "src/assets": "assets", 
    "src/css": "css",
    "src/js": "js",
    "src/favicon.png": "favicon.png",
  });

  // Watch target for hot-reloading
  eleventyConfig.addWatchTarget("./src/css/");

  // A filter to get name of the stored image for a comic
  eleventyConfig.addFilter("seoImageName", function(comic) {
    if (!comic || !comic.title) return "";
    
    const safeTitle = comic.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    const paddedNo = String(comic.number).padStart(3, '0');
    
    return `${paddedNo}_${safeTitle}`;
  });

  // Global liquid config to allow external file reading
  eleventyConfig.setLiquidOptions({
    dynamicPartials: true,
    // strictFilters: false
  });

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
};
