import { describe, expect, it } from "vitest";
import { patellarDislocation } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const line = (key: string, s: string) => Array.from({ length: 8 }, (_, i) => at(`mpfl_${key}${i + 1}_${s}`));

describe("medial patellofemoral ligament", () => {
  it("runs over the medial condyle from the femur to the inner edge of the patella", () => {
    for (const s of SIDES) for (const key of ["upper", "lower", "graft1_", "graft2_"]) {
      const p = line(key, s);
      const femur = geometry(`femur_${s}`);
      expect(distanceToSurface(femur, p[0])).toBeLessThan(0.5);
      expect(distanceToSurface(geometry(`patella_${s}`), p[7])).toBeLessThan(0.5);
      for (const q of p.slice(1, 7)) expect(insideMesh(femur, q), `${key} ${s}`).toBe(false);
      // 報告されている長さの範囲 (46〜75 mm)
      const length = p.slice(1).reduce((sum, q, i) => sum + distance(q, p[i]), 0);
      expect(length).toBeGreaterThan(46);
      expect(length).toBeLessThan(75);
    }
  });

  it("the tunnel and the anchors stay in bone", () => {
    for (const s of SIDES) {
      const paths: [string, Vec3, Vec3, number][] = [
        ["femur", at(`mpfl_graft1_1_${s}`), at(`mpfl_tunnel_tip_${s}`), 3.5],
        ["patella", at(`mpfl_graft1_8_${s}`), at(`mpfl_anchor1_tip_${s}`), 1.5],
        ["patella", at(`mpfl_graft2_8_${s}`), at(`mpfl_anchor2_tip_${s}`), 1.5],
      ];
      for (const [bone, a, b, r] of paths) for (const t of [0.4, 0.6, 0.8, 1]) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        const g = geometry(`${bone}_${s}`);
        expect(insideMesh(g, p), `${bone} ${s} ${t}`).toBe(true);
        expect(distanceToSurface(g, p), `${bone} ${s} ${t}`).toBeGreaterThan(r);
      }
    }
  });

  it("the dislocated patella lies outside the lateral condyle without entering it", () => {
    for (const s of SIDES) {
      const out = s === "L" ? 1 : -1;
      const g = posedLookup(atlas, {}, [], [patellarDislocation(s)]);
      const c = g(`patella_center_${s}`);
      expect((c[0] - at(`lateral_epicondyle_${s}`)[0]) * out).toBeGreaterThan(-2);
      for (const id of ["mpfl_upper8", "mpfl_lower8", "mpfl_anchor1_tip", "patella_center"]) expect(insideMesh(geometry(`femur_${s}`), g(`${id}_${s}`)), id).toBe(false);
    }
  });
});
