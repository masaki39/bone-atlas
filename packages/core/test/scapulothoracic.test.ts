import { describe, expect, it } from "vitest";
import { SCAPULOTHORACIC_BURSA } from "../src/scapulothoracic";
import { distanceToSurface, geometry } from "./helpers";

describe("肩甲骨と胸郭の間の滑液包", () => {
  it("中心は、肩甲骨と肋骨のどちらからも近い", () => {
    for (const bone of ["scapula_L", "ribs"]) expect(distanceToSurface(geometry(bone), SCAPULOTHORACIC_BURSA.center), bone).toBeLessThan(9);
  });
});
