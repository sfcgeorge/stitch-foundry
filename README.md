# My Custom Stitch webapp

A web editor for Brother's My Custom Stitch format. The GUI is easier to use with a mouse than the small touch screen on a Brother sewing machine, and has richer features for stitch design. It's primarily designed for use on a computer with a mouse, but also works on large touch devices like iPad. It's not designed for small screens like iPhone where it would be too fiddly so the UI does not scale down that small.

It's an open source tool for hobbyists so should be kept simple in both implementation choices and features.

## Features

### Import and export

Note: PMV files support 2 formats, this app supports the My Custom Stitch format mode only.

Imports existing .PMV files whether created in this app or on a Brother sewing machine. It can also import projects previously exported from this app to support richer features.

Exports to .PMV files that can be loaded onto a Brother machine and even continue editing on the sewing machine. If a project used any of the richer features of this app then it also exports sidecar files as a zip alongside the plain PMV files (so you're never locked in) - this is a JSON file plus any SVG files you imported. Simple projects just export a PMV file on its own. Projects with multiple passes export each pass as a separate PMV in the zip.

> Project exports use JSZip to create a ZIP archive in memory, then trigger a download using a Blob URL

### Editor

The core of the app is the pattern editor grid. It allows creating stitch patterns up to the maximum size supported by My Custom Stitch. Since the needle moves in an arc the pattern grid is also arced on the width axis, so you can see how the pattern will really stitch.

#### Points

* Once there are >0 points one point is always selected:
  * A selected point stays selected while interacting with other parts of the UI.
  * The most recently added point becomes selected.
  * If the selected point is deleted the selection moves to the previous point in the stitch.
* Clicking a blank space adds a point.
* Clicking a point selects it.
  * If there are multiple points in one place clicking selects the topmost and opens a list of points below it so prior points can be selected.
* Scrolling (mouse or otherwise) moves the point selection through the points.
* Pressing backspace on the keyboard or clicking the remove button in the GUI removes the selected point.

> The pattern grid is an HTML canvas, while toolbars, buttons, layers etc use Preact with semantic HTML and modern CSS.

### Passes

These are like artboards in design software. They show as colored vertical tabs alongside the layers panel - like paper tabs down the side of a binder. The idea is to stitch each pass separately layered on top of each other so a single color sewing machine can act more like an embroidery machine making multi color patterns (albeit small ones). Each pass is given a different color to indicate which thread should be used for this pass. The colors show on the tab and the exported PMV files are suffixed with the color - one for each pass, unless there is only 1 pass.

### Layers

Like layers in design software they show in a list. A single pass can be made up of multiple layers. For example you might have 2 text layers each in a different font to create a monogram. Layers are stitched one after the other in top to bottom order, so make sure you lay them out with that in mind otherwise you'll get connecting stitches going over your layer.

**Points layers**: The default layer for a new project. Where you manually enter points to be stitched. There can be multiple point layers in a pass for organization.

**Text layers**: Allow choosing a font, then automatically turning it into points. Settings:
- Font and font options like bold.
- Outline or midpoint setting for the pointing algorithm.
- Single or triple stitch.
- Tracing: disables the automatic pointing algorithm and makes the text translucent so you can manually enter points on a point layer.

**SVG layers**: Import an SVG and it will automatically turn it into points. Settings:
- Outline or midpoint setting for the pointing algorithm.
- Single or triple stitch.
- Tracing: disables the automatic pointing algorithm and makes the SVG translucent so you can manually enter points on a point layer.

All layer types display in a single color matching the current pass.

Text and SVG layers behave similarly. Both have a nested points layer that can be shown/hidden with a disclosure triangle. In automatic mode the corresponding points layer is hidden. Editing the text or SVG setting such as the text or position or scale automatically regenerates the points. For text layers scaling the layer changes the font size - they are linked.

### Undo/redo

Undo/redo are supported and work as you'd expect where possible.

## Implementation

The repository is organized as a lightweight TypeScript workspace separating the reusable stitch file-format library from the web editor, using native `package.json` workspaces without heavy monorepo tooling.

### Stitch format package

File parsing, validation, and binary serialization live in a standalone, publish-ready workspace package (even if not published to npm initially) so other tools and scripts can easily use it:

- **Runtime-agnostic & zero-dependency:** Written in strict **TypeScript** using standard `Uint8Array` / `ArrayBuffer` / `DataView` APIs only—no DOM, browser, or Node-specific `Buffer` dependencies, so it runs identically in browsers, Node.js, CLIs, and Workers.
- **Extensible format architecture:** Built around modular format codecs so individual formats stay self-contained. The initial implementation targets **Brother My Custom Stitch `.PMV` (`0x0200`)** with full fidelity to [SPECIFICATION.md](SPECIFICATION.md) (preserving native `(F, W)` grid coordinates, header settings, and scaling tables), while making it straightforward to add compiled `.PMV` (`0x0100`) or other sewing/embroidery stitch formats later.

### Web app

The editor is a pure static SPA (no server-side code) targeting modern evergreen browsers—old browsers are not supported, allowing direct use of modern web platform features without polyfills or heavy frameworks.

- **Build & Language:** Strict **TypeScript** bundled with **Vite** into static assets.
- **Editor core (DOM-free):** Project state (passes, layers, and immutable undo/redo history), curved needle-arc geometry, path-to-points generation, and project archive import/export are kept free of DOM/Canvas dependencies so they can be unit-tested headlessly. Uses **JSZip** for in-memory `.zip` archives (multi-pass exports and JSON/SVG sidecars) and **`opentype.js`** to convert font glyphs into vector paths so Text and SVG layers share one pointing pipeline.
- **UI & Canvas:**
  - **HTML Canvas (2D)** for the arced stitch pattern grid.
  - **Preact** (~4 kB) for declarative UI controls (toolbars, binder pass tabs, layer tree, settings panels), keeping the rendered HTML semantic and readable.
- **Styling:** **Modern Vanilla CSS** with readable, semantic class names—using native CSS Grid/Flexbox, CSS Nesting, Custom Properties (e.g. dynamic per-pass thread colors), `<dialog>`, and the Popover API instead of CSS frameworks.

## Deployment

Built with Vite into static assets (`dist/`) and deployed as a pure static SPA (no server-side code) on **Cloudflare Workers Static Assets** using **Cloudflare Workers Builds** connected to GitHub:

- Push to the production branch automatically builds and deploys the static site.
- Non-production branches and pull requests automatically generate isolated preview URLs.
- Static assets are served with `not_found_handling: "single-page-application"`, which is free and unlimited on the Cloudflare Workers Free plan.

## CI

**GitHub Actions** runs automated checks on pull requests and pushes:

- **Vitest** for headless unit tests (including binary `.PMV` round-trip verification against `example-files/`).
- **TypeScript** (`tsc --noEmit`) for strict type-checking.
- **Biome** for fast linting and formatting.

Cloudflare Workers Builds handles building and deploying the app, while GitHub Actions handles test execution and PR status gates.
