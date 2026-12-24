import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, RADIAL_STYLOID_SCREWS, radialStyloidFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("橈骨茎状突起骨折", () => {
  it("茎状突起が近位へずれ、橈骨の尺側の角は動かない", () => {
    for (const s of ["L", "R"] as const) {
      const g = posedLookup(atlas, {}, [], [radialStyloidFracture(s)]);
      const up = (id: string) => g(id)[1] - atlas.landmark(id).position[1];
      expect(up(`radial_styloid_${s}`)).toBeGreaterThan(1.5);
      expect(up(`radial_ulnar_corner_${s}`)).toBeCloseTo(0);
    }
  });

  it("スクリューは骨片から橈骨の近位の部分へ、骨の中を通る", () => {
    for (const s of ["L", "R"] as const) {
      const spec = radialStyloidFracture(s, 0);
      const f = fractureAxes(atlas, spec)!;
      for (const [a, b] of Object.values(RADIAL_STYLOID_SCREWS)) {
        const at = (t: number) => fromLocal(f, a.map((x, k) => x + (b[k] - x) * t) as Vec3);
        for (const t of [0.1, 0.3, 0.6, 0.8, 0.95]) expect(insideMesh(geometry(`radius_${s}`), at(t)), `${s} ${a[1]} ${t}`).toBe(true);
        expect([0.1, 0.9].map((t) => fragmentAt(spec, f, at(t)))).toEqual([0, 1]);
      }
    }
  });
});
