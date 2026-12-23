# Agent Guidelines - Brother PMV Reverse Engineering & Tooling

## Project Overview
This repository contains research, reverse engineering documentation, sample files, and tooling for Brother's My Custom Stitch (MCS) `.PMV` binary file format.

## Key Files & Structure
- [SPECIFICATION.md](file:///Users/sfcgeorge/Documents/Projects/Sewing/PMV/SPECIFICATION.md): Detailed reverse engineering notes, geometry models, grid coordinates, header/footer byte layout, and verification checklists.
- [README.md](file:///Users/sfcgeorge/Documents/Projects/Sewing/PMV/README.md): Project overview and landing documentation.
- `example-files/`: Sample PMV files, machine test exports, and grid templates.
- `BROTHER/`: Reference materials and notes on Brother sewing machines.
- `MaKe-stitch/`: Third-party reference implementation.

## Guidelines for AI Agents
- **Binary Format Truth:** The authoritative source of truth for the native format is empirical binary evidence from machine-saved `UMxxxxxx.PMV` files and controlled tests in `example-files/`, not third-party exporters (like pyembroidery or MaKe-stitch), which contain known simplifications/inaccuracies.
- **Coordinate Conventions:**
  - Coordinates follow physical direction: `F` (feed / pattern length, $0 \le F \le 103$) and `W` (needle swing / pattern width, $0 \le W \le 14$).
  - Stored pairs are in `(F, W)` order.
  - Conversions: $W$ is nominally $0.5\text{ mm}$ per unit ($7\text{ mm}$ full width). $F$ is nominally $5/14\text{ mm} \approx 0.357143\text{ mm}$ per unit ($37\text{ mm}$ maximum length).
- **Modifications & Verification:** When implementing or modifying parsers, validators, or generators, cross-reference against [SPECIFICATION.md](file:///Users/sfcgeorge/Documents/Projects/Sewing/PMV/SPECIFICATION.md) and check empirical sample files before assuming field meanings.
