Personal static website built with [Eleventy](https://www.11ty.dev/), using Liquid for templating.

The site contains webcomics, sketches, and other personal content.

## Project Structure

    .
    ├── src/
    │   ├── pages/                     # Pages and content
    │   ├── _data/                     # Site data and Eleventy collections
    │   │   ├── comics.json
    │   │   ├── published-comics.js
    │   │   ├── site.json
    │   │   └── socials.json
    │   ├── _includes/                 # Liquid layouts and partials
    │   └── assets/
    │       ├── css/                   # CSS source
    │       └── js/                    # JavaScript source
    │           ├── layouts/
    │           ├── pages/
    │           └── utils/
    ├── public/                        # Static files and media
    ├── scripts/
    │   └── sync-assets.js             # Media synchronization and WebP conversion
    ├── .eleventy.js                  # Eleventy configuration
    ├── vite.config.js                # Asset pipeline and build orchestration
    ├── package.json
    └── README.md

All JavaScript uses ES modules (ESM) and is processed through Vite.

## Development

### Install

    npm install

### `npm run dev`

Starts the development server with hot reload for templates, content, CSS, JavaScript, and images.

- Vite watches CSS and JavaScript assets and rebuilds them when they change.
- Tailwind processes CSS during development.
- All JavaScript is handled as ES modules by Vite.
- Eleventy watches site templates and content and serves the site on port `3000`.
- Eleventy Image generates optimized responsive image variants as images are used.

Development does not apply production fingerprinting or production minification to CSS and JavaScript.

### `npm run sync-assets`

Synchronizes artwork and other media from the configured source folders into:

    public/media/

- Supported images are also converted to WebP.
- PDFs are linearized for fast web delivery

Run this after adding or updating media before a production build.

### `npm run build`

Builds the production site:

- Tailwind processes CSS.
- CSS is minified with Lightning CSS and fingerprinted.
- JavaScript is bundled, minified, and fingerprinted through Vite.
- A Vite manifest is generated for asset resolution.
- Eleventy generates the site and responsive image variants.
- Generated HTML is minified, including inline CSS.

### `npm run preview`

Runs the production build and serves `_site/` locally on port `3000`.

### `npm run lint`

Runs ESLint against the project JavaScript.

## Images

[Eleventy Image](https://www.11ty.dev/docs/plugins/image/) performs on-the-fly image optimization for images referenced by the site.

Configured widths are `360`, `600`, and `800`, with WebP output. Generated variants retain the original media directory structure.

A symlink is currently used:

    src/media -> ../public/media

This is required because Eleventy Image expects image inputs under `src/`, and the image input directory cannot currently be configured for this setup.

## Build Flow

### Development

    npm run dev
        │
        ├── Vite
        │   ├── Tailwind → CSS
        │   └── watch CSS/JS
        │       └── JavaScript → ESM
        │
        └── Eleventy
            ├── templates/content
            ├── Eleventy Image
            └── dev server

### Production

    npm run build
        │
        ▼
    Vite
        ├── Tailwind
        ├── CSS minification + fingerprinting
        ├── JS bundling + minification + fingerprinting
        └── manifest
              │
              ▼
    Eleventy
        ├── templates
        ├── responsive images
        └── asset resolution
              │
              ▼
    HTML minification
              │
              ▼
    _site/

## Setup Notes

- This project uses symlinks for asset directories. If you are developing on Windows, please ensure you:
  1. Use terminal in run as adminstrator mode.
  2. configure Git prior to cloning:
     ```bash
     git config --global core.symlinks true
     ```
  3. clone the repo.

- `npm run sync-assets` uses qpdf library. install and add to path before running the command.
