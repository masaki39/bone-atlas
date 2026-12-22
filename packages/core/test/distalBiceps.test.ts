import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("distal biceps tendon", () => {
  it("runs in front of the elbow to the radial tuberosity, clear of the bones", () => {
    for (const s of SIDES) {
      const p = Array.from({ length: 10 }, (_, i) => at(`biceps${i + 1}_${s}`));
      for (let i = 1; i < p.length; i++) for (const t of [0, 0.5]) {
        const q = p[i - 1].map((x, k) => x + (p[i][k] - x) * t) as Vec3;
        for (const b of ["humerus", "ulna", "radius"]) expect(insideMesh(geometry(`${b}_${s}`), q), `${b} ${s} ${i}`).toBe(false);
      }
      for (const q of p.slice(8)) expect(distanceToSurface(geometry(`radius_${s}`), q)).toBeLessThan(1.5);
      // 筋腹の下端から付着部までの腱の長さ。文献では約 63 mm
      const length = p.slice(5).reduce((sum, q, i) => sum + distance(q, p[4 + i]), 0);
      expect(length).toBeGreaterThan(55);
      expect(length).toBeLessThan(90);
    }
  });

  it("the tunnel crosses the radius from the tuberosity to the far cortex", () => {
    for (const s of SIDES) {
      const [a, b] = [at(`biceps_tunnel_${s}`), at(`biceps_tunnel_tip_${s}`)];
      const radius = geometry(`radius_${s}`);
      for (const p of [a, b]) expect(distanceToSurface(radius, p)).toBeLessThan(0.1);
      expect(distance(a, b)).toBeGreaterThan(12);
      for (const t of [0.3, 0.5, 0.7]) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        expect(insideMesh(radius, p)).toBe(true);
        expect(distanceToSurface(radius, p), `${s} ${t}`).toBeGreaterThan(3.5);
      }
    }
  });
});
