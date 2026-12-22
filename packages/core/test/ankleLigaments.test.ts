import { describe, expect, it } from "vitest";
import { lateralAnkleInstability } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("lateral ankle ligaments", () => {
  it("run from the lateral malleolus to the talus and the calcaneus, with published lengths", () => {
    // ATFL 12.0〜24.8 mm、CFL 18.5〜35.8 mm (系統的レビューの範囲)
    for (const s of SIDES) for (const [key, other, min, max] of [["atfl", "talus", 12, 24.8], ["cfl", "calcaneus", 18.5, 35.8]] as const) {
      for (const edge of ["upper", "lower"]) {
        const p = Array.from({ length: 8 }, (_, i) => at(`${key}_${edge}${i + 1}_${s}`));
        expect(distanceToSurface(geometry(`fibula_${s}`), p[0])).toBeLessThan(0.5);
        expect(distanceToSurface(geometry(`${other}_${s}`), p[7])).toBeLessThan(0.5);
        for (const q of p.slice(1, 7)) for (const b of ["fibula", "talus", "calcaneus"]) expect(insideMesh(geometry(`${b}_${s}`), q), `${key} ${edge} ${s} ${b}`).toBe(false);
        const length = p.slice(1).reduce((sum, q, i) => sum + distance(q, p[i]), 0);
        expect(length, `${key} ${edge} ${s}`).toBeGreaterThan(min);
        expect(length, `${key} ${edge} ${s}`).toBeLessThan(max);
      }
      // 前距腓靱帯は前へ、踵腓靱帯は後ろ下へ向かう
      const [from, to] = [at(`${key}_lower1_${s}`), at(`${key}_lower8_${s}`)];
      expect(Math.sign(to[2] - from[2])).toBe(key === "atfl" ? 1 : -1);
    }
  });

  it("the anchors stay inside the fibula", () => {
    for (const s of SIDES) for (const key of ["atfl", "cfl"]) {
      const [a, b] = [at(`${key}_anchor_${s}`), at(`${key}_anchor_tip_${s}`)];
      for (const t of [0.4, 0.7, 1]) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        expect(insideMesh(geometry(`fibula_${s}`), p)).toBe(true);
        expect(distanceToSurface(geometry(`fibula_${s}`), p), `${key} ${s} ${t}`).toBeGreaterThan(1.5);
      }
    }
  });

  it("instability opens the outer side of the joint and moves the talus forward", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], lateralAnkleInstability(s, { tilt: 15, forward: 6 }));
      const gap = (get: (id: string) => Vec3, id: string) => distance(get(`${id}1_${s}`), get(`${id}8_${s}`));
      expect(gap(g, "cfl_lower") - gap(at, "cfl_lower")).toBeGreaterThan(3);
      expect(gap(g, "atfl_upper") - gap(at, "atfl_upper")).toBeGreaterThan(4);
      expect(g(`atfl_upper8_${s}`)[2] - at(`atfl_upper8_${s}`)[2]).toBeGreaterThan(4);
    }
  });
});
