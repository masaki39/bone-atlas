import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { AO_31A_TINTS, ao31AFracture, LATERAL_WALL, lateralWallEnd, lateralWallThickness, limbAxes } from "../src/fracture";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const f = limbAxes(atlas, "femur_L")!;
const bone = geometry("femur_L");
const tintAt = (type: Parameters<typeof ao31AFracture>[1], p: readonly number[]) =>
  ao31AFracture("L", type).fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))!.tint;
const lm = (id: string) => toLocal(f, atlas.landmarks.get(id)!.position);

describe("AO/OTA 31A classification", () => {
  it("the lateral wall is thick in A1 and at most 20.5 mm in A2", () => {
    expect(lateralWallThickness("A1")).toBeGreaterThan(20.5);
    expect(lateralWallThickness("A2")).toBeLessThanOrEqual(20.5);
    // 外側の皮質から始まり、骨の中を通って骨折線に着く
    expect(distanceToSurface(bone, fromLocal(f, LATERAL_WALL))).toBeLessThan(12);
    expect(insideMesh(bone, fromLocal(f, lateralWallEnd("A2")))).toBe(true);
  });

  it("the starting point of the wall belongs to the shaft in A1 and A2, and to the head side in A3", () => {
    const wall = [LATERAL_WALL[0], LATERAL_WALL[1] + 5, 0];
    for (const type of ["A1", "A2"] as const) expect(tintAt(type, wall)).toBeUndefined();
    for (const type of ["A3.1", "A3.2", "A3.3"] as const) expect(tintAt(type, wall)).toBe(AO_31A_TINTS[0]);
  });

  it("only A2 and A3.3 have a separate lesser trochanter", () => {
    const own = (["A1", "A2", "A3.1", "A3.2", "A3.3"] as const).map((type) => tintAt(type, lm("lesser_trochanter_L")) === AO_31A_TINTS[2]);
    expect(own).toEqual([false, true, false, false, true]);
  });

  it("the head stays in the head fragment in every type", () => {
    for (const type of ["A1", "A2", "A3.1", "A3.2", "A3.3"] as const) expect(tintAt(type, lm("femoral_head_center_L"))).toBe(AO_31A_TINTS[0]);
  });
});
