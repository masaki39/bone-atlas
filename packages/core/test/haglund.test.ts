import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { bendPoint, fractureAxes, fragmentAt, haglundHeel } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("Haglund deformity and Achilles reattachment", () => {
  it("raises the upper back corner of the calcaneus and leaves the facet and the insertion alone", () => {
    for (const s of SIDES) {
      const [sick, normal] = [haglundHeel(s), haglundHeel(s, { prominence: 0 })];
      const f = fractureAxes(atlas, sick)!;
      const g = geometry(`calcaneus_${s}`);
      let most = 0;
      for (let i = 0; i < g.positions.length; i += 3) {
        const p = [0, 1, 2].map((j) => g.positions[i + j]) as Vec3;
        expect(bendPoint(normal, f, p)).toEqual(p);
        const [a, b] = [p, bendPoint(sick, f, p)].map((x) => toLocal(f, x));
        const d = Math.hypot(...a.map((v, j) => v - b[j]));
        if (a[1] < -32 || a[2] > -4) expect(d, `${s} ${a}`).toBeLessThan(1.5);
        most = Math.max(most, d);
      }
      expect(most).toBeGreaterThan(4);
      expect(most).toBeLessThan(12);
    }
  });

  it("the cut takes the corner above the insertion, and the four anchors sit in the bone that is left", () => {
    for (const s of SIDES) {
      const spec = haglundHeel(s, { resected: true });
      const f = fractureAxes(atlas, spec)!;
      const g = geometry(`calcaneus_${s}`);
      expect(fragmentAt(spec, f, fromLocal(f, [-4, -11, -28])), s).toBe(0);
      expect(fragmentAt(spec, f, at(`calcaneal_facet_${s}`)), s).toBe(1);
      for (const i of [1, 2, 3, 4]) {
        const [p, tip] = [at(`heel_anchor${i}_${s}`), at(`heel_anchor${i}_tip_${s}`)];
        // 出っ張りの変形が、アンカーの場所を動かさない
        for (const q of [p, tip]) expect(distance(bendPoint(spec, f, q), q), `${s} ${i}`).toBeLessThan(0.6);
        for (const t of [0.1, 0.5, 1]) {
          const q = p.map((v, j) => v + (tip[j] - v) * t) as Vec3;
          expect(insideMesh(g, q), `${s} ${i} ${t}`).toBe(true);
          expect(fragmentAt(spec, f, q), `${s} ${i} ${t}`).toBe(1);
        }
      }
    }
  });
});
