# OCTemplate

A browser-based image template generator: pick a template, upload your images, adjust the settings with a live preview, and export a PNG.

**Live site:** https://octemplate.top (the interface is in Chinese)

There is no backend. Uploaded images are processed in the browser and never leave your device.

## Templates

| Template | Path | Export size (px) |
| --- | --- | --- |
| Arknights Elite 2 operator poster (明日方舟干员精二海报) | `/ake2` | 3000 × 2250 |
| Arknights recruitment screen (明日方舟干员招募界面) | `/akrecruit` | 1920 × 1080 |
| K-pop stage fancam cover (舞台直拍封面) | `/fancam` | 1920 × 1080 |
| The Legend of Luo Xiaohei two-tone character poster (罗小黑人物双色海报) | `/luoxiaohei` | 1080 × 1920 |
| Glitch & ASCII art | `/notmecore` | Same as the uploaded image |
| Battle Royale character guidebook page (《大逃杀》人物公式书) | `/br` | 1584 × 2448 |

## Features

- Live preview while you edit
- Image upload with position, scale or crop controls, depending on the template
- PNG export at a size that does not depend on your screen
- Desktop and mobile layouts
- Light and dark themes

## Tech stack

React 19, TypeScript, Vite 6, Tailwind CSS 3 and shadcn/ui. Images are rendered with the Canvas API.

## Getting started

Requires Node.js 18, 20, or 22 and later.

```bash
npm install
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run fonts:convert` | Convert `.otf` fonts under `src/assets` to `.woff2` |

There are no automated tests or lint rules; `npm run build` is the only automated check.

### Converting fonts

The font script needs `pyftsubset`:

```bash
pip install fonttools brotli zopfli
```

To convert a single file or folder, pass its path:

```bash
npm run fonts:convert -- src/assets/fonts/source-han-sans-sc
```

## Project structure

```text
src/
  app/            App entry, routes and providers
  assets/         Template images and shared fonts
  components/
    <template>/   Form, preview, rendering and export code for one template
    layout/       Page layout, including the shared editor shell
    seo/          Page metadata
    shared/       Components shared by templates
    template/     Home page template cards
    ui/           shadcn/ui components
  data/           Template list and site metadata
  hooks/          Shared hooks, such as image upload
  lib/            Shared image, font and export utilities
  pages/          Route pages
  styles/         Global styles and font declarations
docs/             Product, engineering and template requirement docs (Chinese)
scripts/          Font conversion script
```

## Adding a template

Use `ake2` as the reference implementation.

1. Fill in the [template requirements form](docs/new-template-requirements.md).
2. Build the template in `src/components/<template>/` and add its page to `src/pages/`. The preview and the export must use the same renderer.
3. Register it under the same key in `src/data/siteMetadata.ts` and `src/data/templateList.ts`. The route, home page card and sitemap are generated from these two files.

See [CLAUDE.md](CLAUDE.md) for the architecture and conventions, and the [engineering spec](docs/engineering-spec.md) for file responsibilities. Both are in Chinese.

## Deployment

The site is hosted on Cloudflare Pages. Do not add a top-level `404.html`: without one, Cloudflare Pages serves `index.html` for unknown paths, which direct links such as `/ake2` rely on.
