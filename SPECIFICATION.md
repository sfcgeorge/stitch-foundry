# Brother PMV reverse engineering

## Evidence and scope

The concrete binary evidence for native My Custom Stitch (MCS) is the machine-saved `UMxxxxxx.PMV` samples and `example-files/bPocket-renamed/`. The renamed files were created by the owner as controlled machine tests; their naming conventions are explained below. “Verified” means observed in these samples or confirmed by the owner, not a complete specification for every Brother model. pyembroidery and MaKe-stitch are third-party implementations with imperfect output: their code is useful for comparison, but is not authoritative evidence of the native format.

## My Custom Stitch grid geometry

The [F560 manual](https://download.brother.com/welcome/doch102572/888j92_om01en.pdf), printed p. 68 (PDF page 69), states a maximum MCS design size of **7 mm wide × 37 mm long**. This documented limit is consistent with the template-derived nominal feed scale below: `103 × 5/14 ≈ 36.786 mm`. The curved grid artwork in the [F560 manual](https://download.brother.com/welcome/doch102572/888j92_om01en.pdf) (p. 68) and [Innov-is XV manual](https://download.brother.com/welcome/doch100153/inovxv_om02en.pdf) (p. 198) suggests a radius of **approximately 18 mm**, with a **0.344 mm** centre-to-edge bow across the 7 mm width. This is an estimate from the shared illustration, assuming uniform scaling, not a published mechanical specification.

For needle-swing displacement `u` in mm measured from the centre (`−3.5 ≤ u ≤ 3.5`), the estimated bow is `b = 18 − √(18² − u²)` mm. This notation is independent of screen orientation and the coordinate convention below. In general, radius `R = w²/(8s) + s/2`, where `w` is the full width and `s` is the centre-to-edge bow.

## Coordinate convention and grid orientation

This README names coordinates by physical direction: **`F` = feed / pattern length**, and **`W` = needle swing / pattern width** (7 mm maximum). Native MCS coordinate pairs are stored in **`(F, W)` order**. The machine displays the feed coordinate first and the needle-swing coordinate second, without X/Y labels.

Stored coordinates use different physical axes; do not assume the same millimetres-per-unit conversion for both:

| Axis | Observed editor range | Physical conversion | Evidence |
| :--- | :--- | :--- | :--- |
| Needle swing (`W`) | `0`–`14` (14 steps) | **0.5 mm per unit**, spanning 7 mm | Owner confirmed the full-width endpoint in the diagonal test. |
| Feed (`F`) | `0`–`103` (103 steps) | **Nominally `5/14 mm ≈ 0.357143 mm` per unit** | Brother grid template marks 5 mm across 14 feed units; portability to the F560 is assumed, not measured. Owner confirmed the maximum endpoints in the feed and diagonal tests. |

`f-line_repeat.PMV` stores `(0, 0) → (103, 0)`. `diagonal-line_triple.PMV` stores `(0, 0) → (103, 14) → (0, 0) → (103, 14)`; with the long/feed direction displayed vertically, this ran from top left to bottom right. These tests establish the editor bounds used on this machine, not the acceptance bounds for externally generated files.

The owner-supplied [Brother grid template](example-files/grid_template_example.gif) shows the 5 mm feed marking at 14 grid units. The image came from Brother's website for another machine; using the same nominal grid scale for the F560 is an accepted portability assumption. This establishes a template-based design scale, not measured fabric travel or the behavior of the length setting. A future editor can use `feed_mm = F × 5/14` and `needle_mm = W × 0.5` for nominal dimensions, with the feed assumption recorded explicitly.

![Brother My Custom Stitch grid template](example-files/grid_template_example.gif)

For editable designs, constrain integer coordinates to the observed onboard editor ranges: `0 ≤ F ≤ 103`, `0 ≤ W ≤ 14`. Whether the machine can sew out-of-range imported coordinates is outside the intended editor scope.

### Display orientation (not stored in PMV)

The machine's UI toggle rotates the on-screen editing grid between the default vertical view and a horizontal view. Controlled exports of the same needle-swing line in both views were byte-for-byte identical: display orientation is not persisted in the PMV file and does not change the physical stitch directions. The duplicate exports have been consolidated as `n-line_no-repeat.PMV` in `example-files/bPocket-renamed/`.

The supplied paper templates show the feed direction horizontally and the 7 mm needle-swing direction vertically. Screen/page orientation must therefore be kept separate from physical axes in an editor.

## My Custom Stitch point limit

The F560's maximum points per MCS design is **unconfirmed**. [pyembroidery's PMV exporter](https://github.com/EmbroidePy/pyembroidery/blob/main/pyembroidery/PmvWriter.py) caps output at **100 stitch/jump points** (`MAX_PERMITTED_STITCHES = 100`), truncating additional points; this is an exporter limit, not a verified F560 limit. MCS design points also differ from sewn stitches: each interval can use single or triple stitching ([F560 manual](https://download.brother.com/welcome/doch102572/888j92_om01en.pdf), p. 69).

## Sewing machine loading/saving (Brother F560)

There are 2 icons for loading stitches from USB. One is a pocket, the other is a connect the dots icon (My Custom Stitch / MCS).

The pocket seems to load files in the root, and shows the bPocket subfolder. In the bPocket folder it loads everything. Files loaded this way can't be edited in the MCS editor, there's no button to do so. Basic settings like repeat can still be changed.

The machine creates a `BPocket` folder at the USB root and saves its MCS files there (owner-confirmed; the repository uses the spelling `bPocket`). The MCS icon loads files from this folder only. But it doesn't show every file in the folder - seemingly only ones created in the MCS editor. Loaded this way they can be edited and settings can be changed.

## File naming conventions

The observed machine-generated filenames use these prefixes (the expanded names are interpretations):

* **`UMxxxxxx.PMV`** (**User Memory / My Custom Stitch**): Patterns designed or customized within the machine's on-screen My Custom Stitch editor.
* **`UDxxxxxx.PMV`** (**possibly User Default / Built-in**): Factory-shipped templates and built-in decorative stitches exported or stored as pre-compiled stitch streams.

Files with uppercase and lowercase names and extensions have both appeared in the machine’s file selector and loaded successfully.

### Counter persistence and sequence behavior

The observed auto-incrementing filename counter persists across power cycles. Wiping the USB stick and power cycling the machine does not reset the counter; subsequent designs saved to the freshly formatted USB drive continue incrementing from the machine's internal count (e.g. saving starting at `UM000011.PMV` after previously saving up to `UM000010.PMV`). This supports persistent internal state rather than a counter derived solely from the current USB contents; the exact storage mechanism is unconfirmed.

## Binary file structure

The confirmed native MCS samples have the layout below. The `0x0100` compiled variant is outside the verified native MCS specification; third-party code must not be used to infer its layout as a machine guarantee.

| Byte Offset | Data Type | Field Description | Format / Value | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `0x00`–`0x07` | ASCII (`char[8]`) | Magic format signature | `"#PMV0001"` | [1](#notes) |
| `0x08`–`0x2B` | ASCII (`char[36]`) | Copyright notice | `"Copyright by brother industries LTD."` | [1](#notes) |
| `0x2C`–`0x2D` | `uint16` (LE) | Unknown constant (possibly version) | Observed `0x0001` (`01 00`) | [1](#notes) |
| `0x2E` | `uint8` | Auto-cut flag | `0x00`: Cut off, `0x01`: Auto-cut enabled | [1](#notes), [4](#notes) |
| `0x2F` | `uint8` | Knot / Tie-off flag | `0x00`: Knot off, `0x01`: Tie-off knot enabled | [1](#notes), [4](#notes) |
| `0x30` | `uint8` | Single motif / Repeat mode | `0x00`: Repeat enabled (continuous), `0x01`: Single motif (auto-stop) | [1](#notes), [4](#notes) |
| `0x31`–`0x32` | `uint16` (LE) | Unknown, observed zero | `0x0000` | [1](#notes) |
| `0x33` | `int8` | Thread tension offset | Signed offset from default ($3.6 = 0$): e.g. $0.0 = -18$ (`0xEE`), $9.0 = +27$ (`0x1B`) | [1](#notes), [4](#notes) |
| `0x34` | `int8` | Length scaling step offset | Signed index offset into length table (default $3\text{ mm} = 0$, $1\text{ mm} = -4$, $4\text{ mm} = +2$) | [1](#notes), [4](#notes) |
| `0x35` | `int8` | Width scaling step offset | Signed index offset into width table (default $7\text{ mm} = 0$, $0\text{ mm} = -14$) | [1](#notes), [4](#notes) |
| `0x36`–`0x5F` | `uint8[42]` | Unknown bytes | All `0x00` in MCS files | [1](#notes) |
| `0x60`–`0x61` | `uint16` (LE) | Format sub-type flag | `0x0100` (256): Compiled stitch sequence<br>`0x0200` (512): Editable MCS vector points | [1](#notes) |
| `0x62`–`0x63` | `uint16` (LE) | Control point count *(MCS only)* | `N` design vertices, excluding end marker (for `0x0200`) | [1](#notes) |
| `0x64` to `0x64 + 4N − 1` | 16-bit LE pairs (signedness unconfirmed) | MCS vertex array | `N` design vertices in `(F, W)` order | [1](#notes), [5](#notes) |
| `0x64 + 4N` | `uint16[2]` (LE) | MCS end marker | `(0, 256)`, excluded from `N` | [1](#notes) |
| After end marker | `uint8[20]` | MCS parameter block | `00 00 00 00 05 00 00 00 00 00 00 00 00 00 03 00 00 01 00 00` | [1](#notes) |
| Scaling table 1 | Table block | Length scaling table | `[index: uint8, count: uint8]`, entries `(uint16, uint16)` | [1](#notes) |
| Scaling table 2 | Table block | Width scaling table | `[index: uint8, count: uint8]`, entries `(uint16, uint16)` | [1](#notes) |
| Trailer | `uint8[18]` | File terminator | `12 00 ...` followed by zero padding | [1](#notes) |

### Notes

1. Verified by byte-level comparison of `UM000007.PMV`, `UM000008.PMV`, `UM000010.PMV`, and the owner-created files in `example-files/bPocket-renamed/`. There are 17 retained confirmed native MCS samples in these two sets after removing one identical display-orientation export.
2. Third-party comparison only: pyembroidery's [`PmvReader.py`](https://github.com/EmbroidePy/pyembroidery/blob/main/pyembroidery/PmvReader.py) / [`PmvWriter.py`](https://github.com/EmbroidePy/pyembroidery/blob/main/pyembroidery/PmvWriter.py). The referenced compiled reader treats the feed coordinate as relative and the lateral coordinate as absolute; this is not proof of Brother's native compiled layout. In particular, the compiled header offsets require further verification.
3. The [EduTech Wiki PMV entry](https://edutechwiki.unige.ch/en/Stitch_format_PMV) is a secondary reference, not evidence for the native MCS layout documented here.
4. Official Brother guidelines for stitch drafting are published in [Brother Support FAQ faqh00100482_000](https://support.brother.com/g/b/faqend.aspx?c=us&lang=en&prod=hf_inovnq1300eus&faqid=faqh00100482_000).
5. Empirically isolated and verified via single-variable setting tests (`example-files/bPocket-renamed/`).

## Scaling tables and display behavior

Near the end of each confirmed native MCS file (preceded by the fixed 20-byte block documented above), there are two discrete scaling/density lookup tables: **Table 1 (Length)** followed by **Table 2 (Width)**. Each table block consists of:

* `default_index`: `uint8` (0-based index of the default setting selected on-screen).
* `entry_count`: `uint8` (number of step points in the table).
* Array of `[user_value: uint16, internal_ratio: uint16]` pairs.

### Are scaling tables required? Do they apply in both modes?

Both tables are present in every confirmed native MCS sample. Presence does not establish whether the machine requires every byte, or how it handles altered or omitted tables. Compiled-mode table behavior remains outside this verified scope:

1. **User Memory / My Custom Stitch Mode (`0x0200`):**
   * The bytes below come from the native files. The second values appear to be scaling ratios, with `1000` as nominal unity. Their effect on sewn dimensions remains unmeasured.
   * **Standard Brother MCS values:** All confirmed native MCS samples share identical table bytes:
     * **Length Table (7 steps, default index 4):**
       `[(100, 333), (150, 500), (200, 667), (250, 833), (300, 1000), (350, 1167), (400, 1333)]`
       * Index 4 represents the default $1.0\times$ scale (`300` user value / `1000` internal ratio).
     * **Width Table (15 steps, default index 14):**
       `[(0, 0), (50, 71), (100, 143), (150, 214), (200, 286), (250, 357), (300, 426), (350, 500), (400, 571), (450, 643), (500, 714), (550, 786), (600, 857), (650, 926), (700, 1000)]`
       * Spanning from `0` to `700` (7.0 mm maximum width in 0.5 mm steps), with index 14 mapping `700` to full ratio `1000`.

The width ratios `426` at user value `300` and `926` at `650` are present in all confirmed samples. They differ from simple rounded proportional ratios (`429` and `929`). Preserve the observed bytes; whether these are calibration choices or firmware quirks is unknown.

### Third-party tables and display distortion

pyembroidery generates synthetic scaling tables and transforms coordinates when exporting its compiled variant. Its output is not a reference for native MCS correctness. Differences in its tables are candidates for explaining observed preview distortion, but the causal explanation is unverified. Compare otherwise identical files with only the tables changed, then measure both preview and sewn dimensions before attributing distortion to table indices, ratios, or motor limits.

### MaKe-stitch vs. pyembroidery export

The [MaKe-stitch](MaKe-stitch/MaKe-stitch.py) application provides an on-screen grid editor tailored for designing custom stitches:

* **Interactive design environment:** MaKe-stitch applies coordinate scaling (`PMV_SCALE = 2.5`) and a parabolic grid-display transform (`px -= py * py / 75.0`). The code does not establish that these values represent the physical feed geometry or native MCS units.
* **Underlying file export:** When saving files, MaKe-stitch does not implement an independent PMV encoder; it delegates exporting directly to `pyembroidery.write()` (see `on_menu_export` in the source). Consequently, PMV files created with MaKe-stitch produce the same underlying `PmvWriter` binary structure—including the synthetic scaling tables and compiled `0x0100` mode. The cause of the observed display distortion remains unverified.

## My Custom Stitch (`0x0200`) Specification & Implementation Guide

This section describes the observed layout of the confirmed native MCS samples as a basis for an encoder. Successful loading, editing, sewing, and machine resaving of newly generated files still require hardware verification. Each item is marked with its verification status and empirical reference.

### Binary Memory Map

In all 17 retained confirmed samples, total file size is $234 + 4N$ bytes: a 100-byte header, $N$ four-byte design vertices, a four-byte `(0, 256)` end marker, and a 130-byte footer. $N$ excludes the end marker:

| Offset Range | Size | Field Name | Data Type & Value | Verification Status | Reference / Verification Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0x00`–`0x07` | 8 B | Magic Signature | ASCII `"#PMV0001"` | **Verified** | Byte match across `UM000007`, `UM000008`, `UM000010`. |
| `0x08`–`0x2B` | 36 B | Copyright / Vendor | ASCII `"Copyright by brother industries LTD."` | **Verified** | Exact 36-byte string in all confirmed MCS samples. Removing or replacing it in a native MCS file has not been established by these samples. |
| `0x2C`–`0x2D` | 2 B | Unknown Constant (possibly version) | `uint16` LE: always `0x0001` (`01 00`) | **Verified** | Value constant across confirmed MCS samples; meaning unconfirmed. |
| `0x2E` | 1 B | Auto-cut Flag | `uint8`: `0x00` = off, `0x01` = auto-cut enabled | **Verified** | Verified by `n-line_knot_cut.PMV` vs `n-line_knot.PMV`. |
| `0x2F` | 1 B | Tie-off / Knot Flag | `uint8`: `0x00` = off, `0x01` = knot enabled | **Verified** | Verified by `n-line_knot.PMV`. |
| `0x30` | 1 B | Single / Repeat Mode | `uint8`: `0x00` = repeat (continuous), `0x01` = single motif | **Verified** | Verified by `n-line_repeat.PMV` vs `n-line_no-repeat.PMV`. |
| `0x31`–`0x32` | 2 B | Unknown, observed zero | `0x0000` | **Verified** | Always zero across all MCS test files. |
| `0x33` | 1 B | Thread Tension Offset | Signed `int8`: offset from $3.6$ baseline ($0.0 = -18$ [`0xEE`], $9.0 = +27$ [`0x1B`]) | **Verified** | Verified by `n-line_tension-0.PMV` and `tension-9.PMV`. |
| `0x34` | 1 B | Length Step Offset | Signed `int8`: offset from table index 4 ($1\text{ mm} = -4$ [`0xFC`], $4\text{ mm} = +2$ [`0x02`]) | **Verified** | Verified by `n-line_length-1.PMV` and `length-4.PMV`. |
| `0x35` | 1 B | Width Step Offset | Signed `int8`: offset from table index 14 ($0\text{ mm} = -14$ [`0xF2`], $7\text{ mm} = 0$) | **Verified** | Verified by `n-line_width-0.PMV`. |
| `0x36`–`0x5F` | 42 B | Unknown Zero-filled Bytes | All zeroes (`0x00` $\times 42$) | **Verified** | Zero-filled across all MCS test files. |
| `0x60`–`0x61` | 2 B | Format Mode Flag | `uint16` LE: `0x0200` (512) | **Verified** | Observed in every confirmed native MCS sample; changing this field alone is not proven sufficient for editability. |
| `0x62`–`0x63` | 2 B | Design Vertex Count | `uint16` LE: $N$, excluding end marker | **Verified** | `UM000007`: 52; `UM000008`: 7; `UM000010`: 37. Two-vertex tests: 2. |
| `0x64` to $0x64 + 4N - 1$ | $4N$ B | Vertex Coordinates | Array of 16-bit LE pairs: `(F, W)` | **Layout verified; signedness unconfirmed** | First vertex is simply array element 0. All observed coordinate components are nonnegative; needle units are 0.5 mm; nominal feed units are 5/14 mm based on the Brother template and the accepted portability assumption. |
| $0x64 + 4N$ | 4 B | End Marker | Two LE 16-bit values: `(0, 256)` | **Verified** | Follows the $N$ design vertices in all confirmed samples. |
| $0x68 + 4N$ | 20 B | Fixed Parameter Block | Hex: `00 00 00 00 05 00 00 00 00 00 00 00 00 00 03 00 00 01 00 00` | **Bytes verified; meaning unknown** | Identical across all confirmed samples. |
| $0x7C + 4N$ | 30 B | Length Table | Header `[0x04, 0x07]` + 7 pairs of `uint16` LE | **Bytes verified** | Identical across all confirmed samples. |
| $0x9A + 4N$ | 62 B | Width Table | Header `[0x0E, 0x0F]` + 15 pairs of `uint16` LE | **Bytes verified** | Identical across all confirmed samples. |
| File Trailer | 18 B | Terminator Block | Hex: `12 00 02 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00` | **Verified** | Identical final 18 bytes across all confirmed MCS samples. |

### Standard Static Boilerplate (Post-Stitch Block)

Because the parameter block, scaling tables, and trailer are identical across all confirmed MCS samples, an implementation can append this exact 130-byte static constant payload immediately after the `(0, 256)` sentinel:

```python
# 130-byte constant boilerplate observed in the confirmed Brother MCS (0x0200) samples:
MCS_STATIC_POST_STITCH_PAYLOAD = bytes([
    # Fixed 20-byte parameter block
    0x00, 0x00, 0x00, 0x00, 0x05, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x03, 0x00,
    0x00, 0x01, 0x00, 0x00,
    # Length scaling table (index 4, count 7)
    0x04, 0x07,
    0x64, 0x00, 0x4D, 0x01,  # (100, 333)
    0x96, 0x00, 0xF4, 0x01,  # (150, 500)
    0xC8, 0x00, 0x9B, 0x02,  # (200, 667)
    0xFA, 0x00, 0x41, 0x03,  # (250, 833)
    0x2C, 0x01, 0xE8, 0x03,  # (300, 1000) - nominal 1.0x
    0x5E, 0x01, 0x8F, 0x04,  # (350, 1167)
    0x90, 0x01, 0x35, 0x05,  # (400, 1333)
    # Width scaling table (index 14, count 15)
    0x0E, 0x0F,
    0x00, 0x00, 0x00, 0x00,  # (0, 0)
    0x32, 0x00, 0x47, 0x00,  # (50, 71)
    0x64, 0x00, 0x8F, 0x00,  # (100, 143)
    0x96, 0x00, 0xD6, 0x00,  # (150, 214)
    0xC8, 0x00, 0x1E, 0x01,  # (200, 286)
    0xFA, 0x00, 0x65, 0x01,  # (250, 357)
    0x2C, 0x01, 0xAA, 0x01,  # (300, 426)
    0x5E, 0x01, 0xF4, 0x01,  # (350, 500)
    0x90, 0x01, 0x3B, 0x02,  # (400, 571)
    0xC2, 0x01, 0x83, 0x02,  # (450, 643)
    0xF4, 0x01, 0xCA, 0x02,  # (500, 714)
    0x26, 0x02, 0x12, 0x03,  # (550, 786)
    0x58, 0x02, 0x59, 0x03,  # (600, 857)
    0x8A, 0x02, 0x9E, 0x03,  # (650, 926)
    0xBC, 0x02, 0xE8, 0x03,  # (700, 1000) - nominal 1.0x (7.0 mm)
    # File trailer (18 bytes)
    0x12, 0x00, 0x02, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00
])
```

### Empirical Verification Checklist for Custom Implementation

File generation is deferred until the format is understood with sufficient confidence. The following records confirmed behavior and later verification work; it does not call for generating files now:

1. **Folder Placement & Naming:**
   * The machine creates `BPocket` at the USB root and saves MCS files there. No parent directory is required. Whether the MCS browser requires the `UM` prefix remains unconfirmed.
2. **Vertex Array and Round Trip:**
   * Store $N$ design vertices in `(F, W)` order beginning at `0x64`, followed by the end marker and observed footer. Verify a generated file loads in the MCS editor, preserves its first and last vertices, and can be edited and saved again. Compare the machine-resaved bytes.
3. **Hardware Point Limit:**
   * *Deferred until file generation is available:* Generate a sequence of test files with 50, 100, 105, 150 points. Load each in the MCS editor to determine the true hardware limit (verifying whether 100 is an exporter cap or hardware ceiling).
4. **Single vs. Triple Stitch Encoding:**
   * *Status:* **Verified**. The triple-stitch shortcut stores four vertices for three traversals of the segment, as shown in `n-line_no-repeat_triple-stitch.PMV` and `diagonal-line_triple.PMV`: $A \to B \to A \to B$.

## Brother Design Guidelines & Practical Tips

Brother provides official design advice for the My Custom Stitch feature in [FAQ faqh00100482_000](https://support.brother.com/g/b/faqend.aspx?c=us&lang=en&prod=hf_inovnq1300eus&faqid=faqh00100482_000). For building an editor or digitizing custom stitches, these practical design principles apply:

* **Continuous Line Flow:**
  * Stitches must be designed as a single continuous line path without travel jumps.
  * To produce closed loops or solid motifs, double-back along previously stitched lines or cross paths deliberately.
* **Start and End Alignment (Repeat Continuity):**
  * For patterns intended to run continuously (repeat mode), the **starting point** and **ending point** should align on the same needle-swing position (`W`), with feed spacing (`F`) planned to maintain rhythmic intervals across cycle boundaries.
  * The precise joining behavior when endpoints differ in `W` requires a repeat-mode sewing test; a connecting movement must not be assumed to be an unstitched jump.
* **Grid Alignment:**
  * The confirmed native files store integer grid coordinates. Use integer grid positions for initial export; use 0.5 mm per needle unit and the template-derived nominal 5/14 mm per feed unit. Limit coordinates to the observed onboard editor ranges.
* **Feed Direction Sensitivity:**
  * Reverse-feed and large needle-swing segments should be evaluated by sewing test designs. No numerical mechanical threshold has been established by the confirmed samples.

## Deferred physical verification

* **Length scaling:** Measure fabric travel at recorded length settings to distinguish nominal template dimensions from actual sewn dimensions and verify the scaling-table interpretation.
* **Long segments:** The owner expects no additional needle penetrations between specified endpoints; verify by sewing later.
* **Repeat joins:** Check the placement of successive motifs and joins between differing endpoint needle positions later.
* **Curvature:** Create three points at the same feed coordinate, with needle positions `0`, `7`, and `14`, in the onboard editor. Sew in single-stitch mode. If the penetrations are not collinear, measure the middle point's perpendicular distance from the line through the outer two points, as well as the outer-point separation. This tests the curvature hypothesis; a triangle is not assumed in advance. Record width/length settings and repeat the measurement to assess fabric/feed variation. For outer separation `w` and measured bow `s`, a circular model gives `R = w²/(8s) + s/2` when `s > 0`.
* **Generated-file round trip and point ceiling:** Deferred until file generation is appropriate; no new PMV files are being generated at this stage.
