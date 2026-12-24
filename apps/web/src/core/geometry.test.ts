import { describe, expect, it } from "vitest";
import { mcsPointToPhysicalMm, NEEDLE_ARC_RADIUS_MM, needleArcBowMm } from "./geometry.js";

describe("geometry", () => {
  it("computes zero bow at needle center and symmetric ~0.344 mm bow at outer edges", () => {
    expect(NEEDLE_ARC_RADIUS_MM).toBe(18);
    expect(needleArcBowMm(7)).toBe(0);
    expect(needleArcBowMm(0)).toBeCloseTo(0.344, 3);
    expect(needleArcBowMm(14)).toBeCloseTo(0.344, 3);
    expect(needleArcBowMm(0)).toBeCloseTo(needleArcBowMm(14), 10);
  });

  it("converts MCS (F, W) coordinates to nominal physical millimeters", () => {
    const center = mcsPointToPhysicalMm({ feed: 0, width: 7 });
    expect(center.feedMm).toBe(0);
    expect(center.needleMm).toBe(3.5);
    expect(center.bowMm).toBe(0);

    const maxCorner = mcsPointToPhysicalMm({ feed: 103, width: 14 });
    expect(maxCorner.feedMm).toBeCloseTo(36.786, 3);
    expect(maxCorner.needleMm).toBe(7);
    expect(maxCorner.bowMm).toBeCloseTo(0.344, 3);
  });
});
