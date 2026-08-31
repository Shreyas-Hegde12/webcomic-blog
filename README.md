A static site built with Eleventy to host my webcomics, sketches, stories, and blog posts.

## Architecture Overview

* **Generator:** Eleventy (11ty)
* **Templating:** Liquid (.liquid)
* **Styling & Logic:** Vanilla CSS and JavaScript
* **Image Processing:** Sharp (Node.js)
* **Data Flow:** Comic pages are dynamically generated from `comics.json`. 

## Folder Structure

```text
├── .eleventy.js                  # Eleventy configuration and custom filters
├── src/
│   ├── _data/                    # Global data files
│   │   ├── comics.json           # Comic metadata (title, number, tags)
│   │   ├── published-comics.js   # Filtered list of comics
│   │   ├── site.json             # Global site variables
│   │   └── socials.json          # Social media handles
│   ├── _includes/layouts/
│   │   ├── base.liquid           # HTML boilerplate
│   │   └── post.liquid           # Shared layout for content (comics, articles)
│   ├── comics/
│   │   └── comic.liquid          # template for comic content
│   ├── pages/                    # Site sections (About, Games, Sketches, etc.)
│   ├── css/ & js/                
│   └── index.html                # Homepage

```

## Local Development

Install dependencies:

```bash
npm install

```
Build the Eleventy Site:

```bash
npm run build

```

Build and Run the local server:

```bash
npm run start

```

## Adding a New Comic

1. Add a new entry to `src/_data/comics.json`:
```json
{
  "title": "Comic Title",
  "number": "25",
  "tags": ["tag1", "tag2"],
  "search_index": "Description for alt text...",
  "aspect_ratio": "16 / 14"
}

```
2. Add corresponding files to comic/ and thumbnails/ as number_title.webp

3. Build eleventy project.
