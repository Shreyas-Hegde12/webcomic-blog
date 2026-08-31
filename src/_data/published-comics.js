const comics = require("./comics.json");

module.exports = comics
  .filter(comic => comic.published !== false)
  .sort((a, b) => Number(a.comic_no) - Number(b.comic_no));