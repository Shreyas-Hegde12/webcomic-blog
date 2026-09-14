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

Starts the Eleventy development server with live rebuilds.

During development, CSS and JavaScript are served directly from `src/assets/` rather than being processed, minified, and fingerprinted. This keeps the development workflow fast and allows changes to source assets to be picked up directly by the development server.

Eleventy also generates responsive image variants as part of the development server workflow.

### Production Build

If artwork or other media has been added or changed, synchronize the assets from the configured local folders to `public/` first using:

```bash
npm run sync-assets
```

Then run:

```bash
npm run build
```

The production build processes and fingerprints CSS and JavaScript, builds the site with Eleventy, and minifies the generated HTML.

### Production Preview

```bash
npm run preview
```

Runs the production build and serves the resulting output without hot reload.

This is useful for checking the site as it will be generated for deployment, including production CSS and JavaScript assets, responsive image processing, and final HTML minification.

### Lint

```bash
npm run lint
```

Runs ESLint against the project JavaScript.

## Adding or Updating a Comic

Comic metadata is kept separately from the Liquid template.

1. Add or update the comic data in `src/_data/comics.json`.
2. Mark it as published when it should appear on the site.
3. Add or update the artwork in the configured asset source directory.
4. Synchronize the assets:

   ```bash
   npm run sync-assets
   ```

5. Run the development server and verify the comic page and media:

   ```bash
   npm run dev
   ```

6. Check the production output with:

   ```bash
   npm run preview
   ```

7. Run the production build before deploying:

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

### Responsive Images

[Eleventy Image](https://www.11ty.dev/docs/plugins/image/) processes images referenced by `<img>` elements in HTML and Liquid files.

Configured image widths are generated automatically, and the resulting `<img>` elements receive the appropriate `src`, `srcset`, and `sizes` attributes.

For example:

```text
public/media/comics/abcd.webp
```

can produce variants such as:

```text
_site/media/comics/abcd-w600.webp
_site/media/comics/abcd-w800.webp
```

The transformed images remain in the same relative media directory as the original asset. Passthrough of `public/media` is preserved as well.

### Image Source Symlink

Eleventy Image currently expects image input paths to resolve from `src/`, and the input directory cannot be configured for this setup.

Since site media is stored in `public/`, a relative symlink is used:

```text
src/media -> ../public/media
```

This allows paths such as `/media/comics/abcd.webp` to resolve correctly when Eleventy Image looks for the source file under `src/`.

Do not remove this symlink unless the Eleventy Image configuration is changed to support the actual media source directory.

## Build Scripts

The main processing scripts are:

- `scripts/sync-assets.js` — synchronizes media and converts supported images to WebP
- `scripts/build-css.js` — processes, minifies, and fingerprints CSS using Lightning CSS
- `scripts/build-js.js` — minifies and fingerprints JavaScript using Terser
- `scripts/minify-html.js` — minifies generated HTML after the Eleventy build

CSS and JavaScript assets are fingerprinted for cache busting during production builds.

## Build Flow

### Development

```text
src/assets/css/ ──────────────┐
                             │
src/assets/js/ ──────────────┤
                             ▼
                         Eleventy
                             │
                             ├── Liquid templates
                             ├── Eleventy Image
                             │   └── generate responsive variants
                             └── serve source CSS/JS
                             │
                             ▼
                     Development server
```

`npm run dev` starts Eleventy's development server with `ELEVENTY_ENV=development`.

In development, CSS and JavaScript are passed through directly from `src/assets/` without the production build and fingerprinting steps.

### Production

```text
Configured asset sources
          │
          ▼
   sync-assets.js
          │
          ├── synchronize media
          └── convert supported images to WebP
          │
          ▼
     public/media/
          │
          │
          ├───────────────┐
          │               │
          ▼               ▼
       src/media      Passthrough
       (symlink)          │
          │               │
          └───────┬───────┘
                  ▼
              Eleventy
                  │
                  ├── Liquid templates
                  ├── Eleventy Image
                  │   └── generate responsive variants
                  ├── build-css.js
                  │   └── minify and fingerprint CSS
                  └── build-js.js
                      └── minify and fingerprint JavaScript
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

`npm run build` runs the production asset builds, Eleventy, and final HTML minification.

`npm run preview` runs the complete production build and serves the resulting `_site/` directory locally without hot reload.
