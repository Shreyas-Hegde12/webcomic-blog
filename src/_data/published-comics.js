import comics from "./comics.json" with { type: "json" };

export default comics
  .filter((comic) => comic.published !== false)
  .sort((a, b) => Number(a.comic_no) - Number(b.comic_no));
