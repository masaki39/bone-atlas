import { describe, expect, it } from "vitest";
import { medialKneeOpening } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("medial collateral ligament", () => {
  it("runs over the inner side of the knee, with the published length", () => {
    // 浅層の長さは 90〜120 mm と報告されている
    for (const s of SIDES) for (const key of ["upper", "lower", "graft"]) {
      const p = Array.from({ length: 8 }, (_, i) => at(`mcl_${key}${i + 1}_${s}`));
      expect(distanceToSurface(geometry(`femur_${s}`), p[0])).toBeLessThan(0.5);
      expect(distanceToSurface(geometry(`tibia_${s}`), p[7])).toBeLessThan(0.5);
      for (const q of p.slice(1, 7)) for (const b of ["femur", "tibia"]) expect(insideMesh(geometry(`${b}_${s}`), q), `${key} ${s} ${b}`).toBe(false);
      const length = p.slice(1).reduce((sum, q, i) => sum + distance(q, p[i]), 0);
      expect(length).toBeGreaterThan(90);
      expect(length).toBeLessThan(120);
    }
  });

  it("the tunnels stay inside the bones", () => {
    for (const s of SIDES) for (const [bone, i] of [["femur", 1], ["tibia", 8]] as const) {
      const [a, b] = [at(`mcl_graft${i}_${s}`), at(`mcl_${bone}_tunnel_tip_${s}`)];
      for (const t of [0.4, 0.7, 1]) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        expect(insideMesh(geometry(`${bone}_${s}`), p)).toBe(true);
        expect(distanceToSurface(geometry(`${bone}_${s}`), p), `${bone} ${s} ${t}`).toBeGreaterThan(3.5);
      }
    }
  });

  it("the tear opens the inner side by more than 10 mm (grade III) and moves the foot outwards", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], medialKneeOpening(s, 11));
      const rim = `meniscus_medial6_${s}`;
      expect(at(rim)[1] - g(rim)[1]).toBeGreaterThan(10);
      expect(at(rim)[1] - g(rim)[1]).toBeLessThan(15);
      expect((g(`medial_malleolus_${s}`)[0] - at(`medial_malleolus_${s}`)[0]) * (s === "L" ? 1 : -1)).toBeGreaterThan(40);
    }
  });
});
