# Website

Personal static website built with [Eleventy](https://www.11ty.dev/), using Liquid for templating.

The site contains webcomics, sketches, and other personal content.

## Project Structure

```text
.
├── src/
│   ├── content/                 # Pages and content
│   ├── _data/                   # Site data and Eleventy collections
│   │   ├── comics.json          # Comic metadata
│   │   └── published-comics.js  # Published comics collection
│   ├── _includes/               # Liquid layouts and partials
│   └── assets/
│       ├── css/                 # CSS source
│       └── js/                  # JavaScript source
│
├── public/                      # Static media
├── scripts/                     # Asset processing and build scripts
├── package.json
└── README.md
```

## Development

### Install

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Runs the development build and starts the Eleventy development server.

### Production Build

```bash
npm run build
```

If artwork or other media has been added or changed, synchronize the assets from local folder to /public/ using:

```bash
npm run sync-assets
```

## Adding or Updating a Comic

Comic metadata is kept separately from the Liquid template.

1. Add or update the comic data in `src/_data/comics.json`.
2. Mark it as published when it should appear on the site.
3. Add or update the artwork in the configured asset source directory.
4. Run:

   ```bash
   npm run sync-assets
   ```
5. Run the development server and verify the comic page and media.
6. Run the production build before deploying:

   ```bash
   npm run build
   ```

Individual comic pages are generated from the published comics collection by:

```text
src/content/comics/comic.liquid
```

## Assets

Artwork and other media can be kept outside the repository and synchronized into:

```text
public/media/
```

Asset synchronization is handled by:

```text
scripts/sync-assets.js
```

The script also converts supported images to WebP.

CSS and JavaScript are processed during the build:

* CSS: `scripts/build-css.js` using Lightning CSS
* JavaScript: `scripts/build-js.js` using Terser
* Generated HTML: `scripts/minify-html.js`

CSS and JavaScript assets are fingerprinted for cache busting.

## Build Flow

```text
Asset sources
    │
    ▼
sync-assets.js
    │
    ▼
public/media/
    │
    ▼
Eleventy
    │
    ▼
_site/
    │
    ▼
minify-html.js
    │
    ▼
Production output
```

CSS and JavaScript are processed separately before being used by the Eleventy build
