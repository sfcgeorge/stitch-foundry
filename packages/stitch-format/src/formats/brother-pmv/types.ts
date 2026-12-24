/**
 * Native Brother My Custom Stitch (`.PMV` `0x0200`) coordinate point in `(F, W)` order.
 *
 * - `feed` (`F`): Feed / pattern length axis, constrained to `0 <= feed <= 103`
 *   in the onboard editor (nominally `5/14 mm` per unit).
 * - `width` (`W`): Needle-swing / pattern width axis, constrained to `0 <= width <= 14`
 *   in the onboard editor (`0.5 mm` per unit, `7 mm` full width).
 */
export interface McsPoint {
  readonly feed: number;
  readonly width: number;
}
