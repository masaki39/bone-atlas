import { describe, expect, it } from "vitest";
import { distalHumerusFracture, fractureAxes, fragmentAt, fracturedPoint } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const between = (a: Vec3, b: Vec3, t: number) => a.map((x, i) => x + (b[i] - x) * t) as Vec3;

describe("distal humerus fracture and double plating", () => {
  it("the shaft stays, and the two columns move apart", () => {
    for (const s of SIDES) {
      const spec = distalHumerusFracture(s, { spread: 5, up: 5, turn: 14 });
      const f = fractureAxes(atlas, spec)!;
      const [shaft, med, lat] = [at(`humeral_shaft_dist_${s}`), at(`humeral_epicondyle_medial_${s}`), at(`humeral_epicondyle_lateral_${s}`)];
      expect([shaft, med, lat].map((p) => fragmentAt(spec, f, p))).toEqual([0, 1, 2]);
      const moved = [med, lat].map((p) => fracturedPoint([spec], atlas, `humerus_${s}`, p));
      expect(Math.abs(moved[1][0] - moved[0][0]) - Math.abs(lat[0] - med[0])).toBeGreaterThan(8);
      expect(fracturedPoint([spec], atlas, `humerus_${s}`, shaft)).toEqual(shaft);
    }
  });

  it("each plate joins its own column to the shaft, and the articular screws stay in the bone", () => {
    for (const s of SIDES) {
      const spec = distalHumerusFracture(s);
      const f = fractureAxes(atlas, spec)!;
      const g = geometry(`humerus_${s}`);
      const part = (id: string) => fragmentAt(spec, f, at(`${id}_${s}`));
      expect([part("dh_medial_plate1"), part("dh_lateral_plate1")]).toEqual([1, 2]);
      for (const id of ["medial_plate5", "medial_plate6", "medial_plate7", "lateral_plate5", "lateral_plate6", "lateral_plate7", "lateral_plate8"]) {
        expect([part(`dh_${id}`), part(`dh_${id}_tip`)], `${s} ${id}`).toEqual([0, 0]);
      }
      // 滑車のスクリューと内側のプレートのスクリューは、割れ目を越えて反対の柱に届く
      expect([1, 2].map((i) => [part(`dh_screw${i}`), part(`dh_screw${i}_tip`)])).toEqual([[2, 1], [1, 2]]);
      for (const i of [1, 2, 3, 4]) {
        for (const t of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) expect(insideMesh(g, between(at(`dh_screw${i}_${s}`), at(`dh_screw${i}_tip_${s}`), t)), `${s} ${i} ${t}`).toBe(true);
      }
    }
  });
});
