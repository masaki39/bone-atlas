import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes, PAUWELS_ANGLES, PAUWELS_CENTER, pauwelsFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { atlas, geometry, insideMesh } from "./helpers";

const f = limbAxes(atlas, "femur_L")!;

describe("Pauwels classification", () => {
  it("the angle to the horizontal of the picture falls within the range of each type", () => {
    const angles = ([1, 2, 3] as const).map((type) => {
      const [nx, ny] = pauwelsFracture("L", type).fragments[0].planes[0].n;
      // 正面像で骨折線が進む向き。大腿骨の座標から画面の水平・鉛直へ直す
      const [a, b] = [fromLocal(f, [0, 0, 0]), fromLocal(f, [ny, -nx, 0])];
      const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      expect(Math.abs(angle - PAUWELS_ANGLES[type])).toBeLessThan(1);
      return angle;
    });
    expect(angles[0]).toBeLessThan(30);
    expect(angles[1]).toBeGreaterThan(30);
    expect(angles[1]).toBeLessThan(50);
    expect(angles[2]).toBeGreaterThan(50);
  });

  it("the line runs through the neck, and only the shaft climbs along it", () => {
    expect(insideMesh(geometry("femur_L"), fromLocal(f, PAUWELS_CENTER))).toBe(true);
    const rest = posedLookup(atlas, {});
    const steep = posedLookup(atlas, {}, [], [pauwelsFracture("L", 3)]);
    expect(steep("greater_trochanter_L")[1] - rest("greater_trochanter_L")[1]).toBeGreaterThan(5);
    expect(Math.abs(steep("femoral_head_center_L")[1] - rest("femoral_head_center_L")[1])).toBeLessThan(1);
  });
});
