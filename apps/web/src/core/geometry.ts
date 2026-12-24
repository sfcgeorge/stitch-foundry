import {
  MCS_FEED_UNIT_MM,
  MCS_MAX_WIDTH,
  MCS_NEEDLE_UNIT_MM,
  type McsPoint,
} from "@stitch-foundry/stitch-format";

/**
 * Estimated needle-swing arc radius in millimeters from Brother manual illustrations.
 * Across a 7 mm width (`-3.5 <= u <= 3.5`), this produces ~0.344 mm center-to-edge bow.
 */
export const NEEDLE_ARC_RADIUS_MM = 18;

/** Physical coordinates derived from a native Brother MCS `(F, W)` point. */
export interface PhysicalPointMm {
  readonly feedMm: number;
  readonly needleMm: number;
  readonly bowMm: number;
}

/**
 * Computes the circular needle-arc bow displacement `b = R - sqrt(R^2 - u^2)` in mm
 * for a needle-swing coordinate `widthUnit`, where `u` is measured from center (`W = 7`).
 */
export function needleArcBowMm(widthUnit: number, radiusMm = NEEDLE_ARC_RADIUS_MM): number {
  const centerOffsetMm = (widthUnit - MCS_MAX_WIDTH / 2) * MCS_NEEDLE_UNIT_MM;
  return radiusMm - Math.sqrt(radiusMm * radiusMm - centerOffsetMm * centerOffsetMm);
}

/** Converts a native MCS `(F, W)` coordinate into nominal physical millimeter values. */
export function mcsPointToPhysicalMm(
  point: McsPoint,
  radiusMm = NEEDLE_ARC_RADIUS_MM,
): PhysicalPointMm {
  return {
    feedMm: point.feed * MCS_FEED_UNIT_MM,
    needleMm: point.width * MCS_NEEDLE_UNIT_MM,
    bowMm: needleArcBowMm(point.width, radiusMm),
  };
}
