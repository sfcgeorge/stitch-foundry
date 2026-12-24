# Agent Guidelines - Brother PMV Reverse Engineering & Tooling

## Project Overview
This repository contains research, reverse engineering documentation, sample files, a standalone stitch file-format library, and the My Custom Stitch web editor for Brother's `.PMV` binary file format.

## Key Files & Structure
- [SPECIFICATION.md](SPECIFICATION.md): Detailed reverse engineering notes, geometry models, grid coordinates, header/footer byte layout, and verification checklists.
- [README.md](README.md): Web app feature spec, architecture split, deployment, and CI overview.
- `example-files/`: Sample PMV files, machine test exports, and grid templates.
- `BROTHER/`: Reference materials and notes on Brother sewing machines.
- `MaKe-stitch/`: Third-party reference implementation.

## Architecture & Package Boundaries
- **Stitch Format Package (standalone workspace package):**
  - Runtime-agnostic, zero-dependency strict TypeScript using standard `Uint8Array` / `ArrayBuffer` / `DataView` only (no DOM, Web Canvas, or Node `Buffer` APIs).
  - Designed with modular, extensible format codecs: initial support is Brother My Custom Stitch `.PMV` (`0x0200`), structured cleanly so additional formats (e.g. compiled `.PMV` `0x0100` or other machine stitch formats) can be added without breaking or diluting format-specific fidelity.
- **Web App (`Vite` + `TypeScript` + `Preact` + `Modern Vanilla CSS`):**
  - **DOM-free editor core:** Keep project state, immutable undo/redo history, curved grid geometry, `opentype.js` / SVG path-to-points logic, and `JSZip` archive packaging decoupled from the DOM and Canvas so they are headlessly testable in Vitest.
  - **UI & Styling:** HTML Canvas (2D) for the curved stitch grid; Preact with readable, semantic HTML and modern Vanilla CSS (Grid/Flexbox, CSS Nesting, Custom Properties, `<dialog>`, Popover API—no utility CSS frameworks or legacy browser hacks). Follow the **"Plum Studio Frame"** palette, rounded sans typography, and neutral stitch-sheet guidelines in [README.md](README.md#design) rather than generic gray/blue defaults. Never parse or construct raw `.PMV` bytes in UI components.
- **Tooling:** **Vite** (build), **Vitest** (headless unit & binary round-trip tests), **TypeScript** (`strict`, `tsc --noEmit`), and **Biome** (linting & formatting).

## Guidelines for AI Agents
- **Binary Format Truth:** The authoritative source of truth for the native format is empirical binary evidence from machine-saved `UMxxxxxx.PMV` files and controlled tests in `example-files/`, not third-party exporters (like pyembroidery or MaKe-stitch), which contain known simplifications/inaccuracies.
- **Coordinate Conventions:**
  - Coordinates follow physical direction: `F` (feed / pattern length, $0 \le F \le 103$) and `W` (needle swing / pattern width, $0 \le W \le 14$).
  - Stored pairs are in `(F, W)` order.
  - Conversions: $W$ is nominally $0.5\text{ mm}$ per unit ($7\text{ mm}$ full width). $F$ is nominally $5/14\text{ mm} \approx 0.357143\text{ mm}$ per unit ($37\text{ mm}$ maximum length).
- **Modifications & Verification:** When implementing or modifying parsers, validators, or generators, cross-reference against [SPECIFICATION.md](SPECIFICATION.md) and check empirical sample files before assuming field meanings.
