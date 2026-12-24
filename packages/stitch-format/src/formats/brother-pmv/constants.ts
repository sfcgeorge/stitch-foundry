/** ASCII magic signature at byte offset `0x00`–`0x07` in Brother `.PMV` files. */
export const PMV_MAGIC = "#PMV0001" as const;

/** ASCII vendor copyright notice at byte offset `0x08`–`0x2B` in native MCS `.PMV` files. */
export const PMV_COPYRIGHT = "Copyright by brother industries LTD." as const;

/** Format sub-type flag (`0x60`–`0x61`, uint16 LE) for compiled stitch sequences. */
export const PMV_MODE_COMPILED = 0x0100 as const;

/** Format sub-type flag (`0x60`–`0x61`, uint16 LE) for editable My Custom Stitch points. */
export const PMV_MODE_MCS = 0x0200 as const;

/** Minimum observed onboard editor feed (`F`) coordinate. */
export const MCS_MIN_FEED = 0 as const;

/** Maximum observed onboard editor feed (`F`) coordinate (103 steps). */
export const MCS_MAX_FEED = 103 as const;

/** Minimum observed onboard editor needle-swing (`W`) coordinate. */
export const MCS_MIN_WIDTH = 0 as const;

/** Maximum observed onboard editor needle-swing (`W`) coordinate (14 steps = 7 mm). */
export const MCS_MAX_WIDTH = 14 as const;

/**
 * Nominal physical feed distance per `F` unit in millimeters (`5 / 14 ≈ 0.357143 mm`).
 * Derived from the Brother grid template marking 5 mm across 14 feed units;
 * portability to the F560 is assumed, not directly measured.
 */
export const MCS_FEED_UNIT_MM = 5 / 14;

/** Physical needle-swing distance per `W` unit in millimeters (`0.5 mm`, 7 mm full width). */
export const MCS_NEEDLE_UNIT_MM = 0.5;
