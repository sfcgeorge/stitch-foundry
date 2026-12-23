# Example Files: Brother bPocket Renamed Tests

This folder contains test files created directly on a Brother sewing machine (Innov-is / F560 series) using the on-screen **My Custom Stitch (MCS)** editor. 

Each file was copied from the USB drive (`bPocket/` directory) and renamed to document the specific stitch geometry and settings changed during testing. These single-variable tests were used to empirically reverse-engineer and verify the MCS binary format (`0x0200` mode).

---

## File Naming Conventions

The filenames use descriptive tokens separated by underscores:

`[geometry_][settings].PMV`

### 1. Geometry & Coordinates
* **`n-line`** (needle swing / width axis line): A stitch line spanning across the needle bar swing ($W$, width axis $0 \dots 14$, $0.5\text{ mm}$ steps up to $7.0\text{ mm}$).
* **`f-line`** (feed / length axis line): A stitch line spanning forward along the fabric feed direction ($F$, feed axis $0 \dots 103$, up to $\approx 37\text{ mm}$).
* **`diagonal-line`**: A full diagonal stitch spanning across both axes (`(0, 0)` to `(103, 14)`).
* **`coords_(X1,Y1)_(X2,Y2)`**: Tests drawn with explicit coordinate endpoints (e.g. `coords_(0,7)_(7,7).PMV` and `coords_(7,7)_(14,7).PMV`).
  * **Finding:** Verified that the initial starting vertex $(X_0, Y_0)$ is stored directly in the header at `0x64`–`0x67`, while subsequent points ($P_1 \dots$) are stored in the array starting at `0x68`.

### 2. Settings & Machine Toggles
* **`repeat` vs. `no-repeat`**:
  * **`repeat`** (continuous chaining mode): Byte `0x30 = 0x00`.
  * **`no-repeat`** (single motif / auto-stop mode): Byte `0x30 = 0x01`.
* **`triple` / `triple-stitch`**:
  * Tapping the machine's "triple stitch" button does not write a special command or bitflag. It simply expands the segment into three explicit back-and-forth coordinate points: $A \to B \to A \to B$.
* **`knot`** (tie-off / reinforcement stitch):
  * Enables the automatic beginning/ending tie-off knot: Byte `0x2F = 0x01` (`0x00` when off).
* **`cut`** (automatic thread cut):
  * Enables automatic thread cutting at stitch completion: Byte `0x2E = 0x01` (`0x00` when off).
  * *Note:* The machine UI links these settings; selecting automatic thread cut automatically activates the knot/tie-off setting (`0x2E = 0x01, 0x2F = 0x01`).
* **`tension-[0-9]`**:
  * Thread tension setting (default on MCS stitches is **3.6**). Stored at byte `0x33` as a signed `int8` relative offset from the 3.6 baseline in steps of $0.2$:
    * Default $3.6 = 0$ (`0x00`)
    * Tension $0.0 = -18$ (`0xEE`)
    * Tension $9.0 = +27$ (`0x1B`)
* **`length-[1-4]`**:
  * Pattern length scale in millimetres (range: $1.0\text{ mm}$ to $4.0\text{ mm}$, default: $3.0\text{ mm}$). Stored at byte `0x34` as a signed step offset into the 7-step length scaling table (default index 4):
    * Default $3.0\text{ mm} = 0$ (`0x00`)
    * Length $1.0\text{ mm} = -4$ (`0xFC`) $\to$ index $4 - 4 = 0$
    * Length $4.0\text{ mm} = +2$ (`0x02`) $\to$ index $4 + 2 = 6$
* **`width-[0-7]`**:
  * Pattern width scale in millimetres (range: $0.0\text{ mm}$ to $7.0\text{ mm}$, default: $7.0\text{ mm}$). Stored at byte `0x35` as a signed step offset into the 15-step width scaling table (default index 14):
    * Default $7.0\text{ mm} = 0$ (`0x00`)
    * Width $0.0\text{ mm} = -14$ (`0xF2`) $\to$ index $14 - 14 = 0$

---

## Machine Sequence Counter Behavior

All files were exported sequentially onto a USB drive. When the USB stick was wiped and the sewing machine power-cycled, subsequent designs saved on the machine started numbering from `11` (`UM000011.PMV`). This confirms that the auto-incrementing file counter is retained in the machine's non-volatile NVRAM rather than derived from files on the USB drive.
