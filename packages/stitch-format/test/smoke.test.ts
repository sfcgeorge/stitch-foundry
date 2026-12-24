import { describe, expect, it } from "vitest";
import {
  MCS_FEED_UNIT_MM,
  MCS_MAX_FEED,
  MCS_MAX_WIDTH,
  MCS_MIN_FEED,
  MCS_MIN_WIDTH,
  MCS_NEEDLE_UNIT_MM,
  PMV_MAGIC,
  PMV_MODE_MCS,
} from "../src/index.js";

describe("brother-pmv constants", () => {
  it("exposes verified PMV signature and MCS mode flag", () => {
    expect(PMV_MAGIC).toBe("#PMV0001");
    expect(PMV_MODE_MCS).toBe(0x0200);
  });

  it("matches documented MCS editor bounds and nominal physical dimensions", () => {
    expect(MCS_MIN_FEED).toBe(0);
    expect(MCS_MAX_FEED).toBe(103);
    expect(MCS_MIN_WIDTH).toBe(0);
    expect(MCS_MAX_WIDTH).toBe(14);
    expect(MCS_MAX_WIDTH * MCS_NEEDLE_UNIT_MM).toBe(7);
    expect(MCS_MAX_FEED * MCS_FEED_UNIT_MM).toBeCloseTo(36.786, 3);
  });
});
