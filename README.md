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

The core of the app is the pattern editor grid. It allows creating stitch patterns up to the maximum size supported by My Custom Stitch. Since the needle moves in an arc the pattern grid is also arced on the width axis, so you can see how the pattern will really stitch. There is a button to toggle whether the grid is shown horizontally or vertically. The default is horizontal, like on Brother machines.

#### Points

* Once there are >0 points one point is always selected:
  * A selected point stays selected while interacting with other parts of the UI.
  * Adding a point inserts it after the currently selected point (appending when the last point is selected, or inserting mid-path when an earlier point is selected) and selects the new point.
  * If the selected point is deleted the selection moves to the previous point in the stitch.
* Clicking a blank space adds a point.
* Clicking a point selects it.
  * If there are multiple points in one place clicking selects the topmost and opens a list of points below it so prior points can be selected.
* Dragging a point (or pressing the arrow keys while a point is selected) moves it on the grid.
* Scrolling (mouse or otherwise) moves the point selection through the points.
* Pressing backspace on the keyboard or clicking the remove button in the GUI removes the selected point.

> The pattern grid is an HTML canvas, while toolbars, buttons, layers etc use Preact with semantic HTML and modern CSS.

#### Stitch settings

Exposes the per-file `.PMV` machine header settings (preserved when importing an existing `.PMV` and written on export):
* **Repeat vs. Single motif** (continuous border vs. auto-stop after one motif—useful for multi-pass designs).
* **Tie-off knot** and **Auto-cut** flags.
* Default **Thread tension**, **Length**, and **Width** offsets.

### Passes

These are like artboards in design software. They show as colored vertical tabs alongside the layers panel - like paper tabs down the side of a binder. The idea is to stitch each pass separately layered on top of each other so a single color sewing machine can act more like an embroidery machine making multi color patterns (albeit small ones). Each pass is given a different color to indicate which thread should be used for this pass. The colors show on the tab and the exported PMV files are suffixed with the color - one for each pass, unless there is only 1 pass. There is an eye icon to toggle visibility while designing, passes export separately so visibility doesn't affect export.

### Layers

Like layers in design software they show in a reorderable list. A single pass can be made up of multiple layers—for example, 2 text layers each in a different font to create a monogram. Because My Custom Stitch has no jump stitches, non-empty stitch layers in a pass are stitched continuously in top-to-bottom order. The implicit connecting stitch from one layer's end point to the next layer's start point is drawn as a **dashed line** on the canvas (alongside subtle start/end indicators) so travel stitches are always visible while arranging or reordering layers.

**Points layers**: The default layer for a new project, where you manually place and edit stitch points. There can be multiple points layers in a pass for organization (or to mix single and triple stitching within one pass). Includes a one-click **Reverse points** action to flip the layer's stitch direction (`1…N` → `N…1`). Settings:
- Single or triple stitch (you still edit clean single vertices in the grid; triple stitch renders thicker on the canvas and expands segments to `A → B → A → B` on `.PMV` export).

**Text layers**: Choose from bundled open-source fonts—including single-line engraving fonts (for clean single-stroke lettering) as well as standard outline fonts—and automatically convert the text into stitch points. Scaling the layer and changing font size are linked. Settings:
- Font (and style options where supported).
- Single or triple stitch.
- Reverse direction (e.g. stitch right-to-left to avoid a long return stitch between stacked layers).
- Trace guide: disables automatic point generation and renders the text translucent as a non-stitching backdrop so you can manually trace points onto a Points layer.

**SVG layers**: Import an SVG and automatically convert its vector paths into stitch points. Settings:
- Single or triple stitch.
- Reverse direction.
- Trace guide: disables automatic point generation and renders the SVG translucent as a non-stitching backdrop so you can manually trace points onto a Points layer.

All layer types display in a single color matching the current pass.

Editing a Text or SVG layer's settings, position, or scale automatically regenerates its stitch points (rotating closed loops to start near the preceding stitch and choosing clean subpath entry points so shapes don't criss-cross unnecessarily). Both Text and SVG layers also have a **Convert to Points** action that bakes their generated points into a regular Points layer when you want to hand-tweak individual vertices or travel routing (reversible with Undo).

### Undo/redo

Undo/redo are supported and work as you'd expect where possible.

## Design

The UI aims for a warm, classy sewing-studio feel (**"Plum Studio Frame"**) rather than sterile corporate slate-gray/blue, while keeping controls crisp and functional for detailed grid work:

- **Palette & surfaces:**
  - **Header frame:** Deep plum/mulberry header bar (`#3d1c4f`) with light text and vibrant berry-pink primary actions (`#ec4899`), echoing the berry/plum accent faceplates on Brother sewing machines.
  - **Workspace & panels:** Warm lavender/mauve-tinted neutrals (`#f3eef7` stage, `#ebe2f2` binder strip, white panels with soft mauve borders `#e2d5eb`, and deep aubergine text `#25182e`) instead of cold grays.
  - **Accents:** Berry pink (`#ec4899` / `#d63384`) for primary actions and active layer selection; rich violet (`#6d28d9`) for active tool toggles, pills, and the selected-point ring.
  - **Neutral pattern sheet:** The stitch grid card itself stays clean neutral white (with an optional dark fabric backdrop toggle when working with white or pale threads) so arbitrary pass thread colors never clash with pink/purple chrome.
- **Typography:** Friendly **rounded sans-serif** (`ui-rounded`, `"SF Pro Rounded"`, `Nunito`, or `Quicksand`—no script fonts) for UI text and headings, paired with tabular **monospace** for `(F, W)` coordinates and millimeter readouts.
- **Tactile details:** Clean **solid dividers** for UI chrome (keeping dashed lines reserved for semantic canvas elements like inter-layer travel stitches and centerlines), a subtle dotted cutting-mat texture on the stage behind the pattern card, and colored paper binder tabs flush against the layers panel.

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
