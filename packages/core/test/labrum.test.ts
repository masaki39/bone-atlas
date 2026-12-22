import { describe, expect, it } from "vitest";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("glenoid labrum", () => {
  it("follows the rim of the socket", () => {
    for (const s of ["L", "R"]) {
      const scapula = geometry(`scapula_${s}`);
      for (let i = 1; i <= 36; i++) {
        const p = at(`labrum${i}_${s}`);
        const r = distance(p, at(`glenoid_center_${s}`));
        expect(r).toBeGreaterThan(11);
        expect(r).toBeLessThan(19);
        expect(distanceToSurface(scapula, p)).toBeLessThan(3);
        expect(distance(p, at(`labrum${(i % 36) + 1}_${s}`))).toBeLessThan(4.5);
      }
    }
  });

  it("the repair anchors stay inside the bone at the lower front", () => {
    for (const s of ["L", "R"]) {
      const scapula = geometry(`scapula_${s}`);
      for (const i of [1, 2, 3]) {
        const [p, tip] = [at(`labrum_anchor${i}_${s}`), at(`labrum_anchor${i}_tip_${s}`)];
        expect(p[1]).toBeLessThan(at(`glenoid_center_${s}`)[1] + 2);
        for (const t of [0.2, 0.4, 0.6, 0.8, 1]) {
          const q = p.map((v, k) => v + (tip[k] - v) * t) as Vec3;
          expect(insideMesh(scapula, q)).toBe(true);
          if (t > 0.3) expect(distanceToSurface(scapula, q)).toBeGreaterThan(1.5);
        }
      }
    }
  });
});
