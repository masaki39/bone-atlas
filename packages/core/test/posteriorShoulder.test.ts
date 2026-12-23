import { describe, expect, it } from "vitest";
import { fragmentAt, fractureAxes, fracturedPoint, posteriorShoulderDislocation, REVERSE_HILL_SACHS } from "../src/fracture";
import { fromLocal, toLocal } from "../src/anatomy";
import { distance, scale } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

describe("posterior shoulder dislocation", () => {
  for (const s of ["L", "R"] as const) {
    const bone = `humerus_${s}`;
    const spec = posteriorShoulderDislocation(s, { out: 1, dent: true });
    const f = fractureAxes(atlas, spec)!;

    it(`${s}: the head goes behind the glenoid, and its rim lies in the dent`, () => {
      const head = toLocal(f, fracturedPoint([spec], atlas, bone, fromLocal(f, [0, 0, 0])));
      expect(head[2]).toBeLessThan(-18);
      // へこみの底が、関節窩の中心より 8〜17 mm うしろの縁に来る
      const floor = toLocal(f, fracturedPoint([spec], atlas, bone, fromLocal(f, scale(REVERSE_HILL_SACHS.dir, REVERSE_HILL_SACHS.floor + 0.1) as Vec3)));
      const glenoid = toLocal(f, atlas.landmark(`glenoid_center_${s}`).position);
      expect(glenoid[2] - floor[2]).toBeGreaterThan(8);
      expect(glenoid[2] - floor[2]).toBeLessThan(17);
      expect(Math.abs(floor[0] - glenoid[0])).toBeLessThan(5);
    });

    it(`${s}: the lesser tuberosity with the subscapularis insertion fills the dent`, () => {
      const moved = posteriorShoulderDislocation(s, { dent: true, tuberosity: "moved" });
      const insertion = atlas.landmark(`subscapularis10_${s}`).position;
      expect(fragmentAt(moved, f, insertion)).toBe(1);
      const p = toLocal(f, fracturedPoint([moved], atlas, bone, insertion));
      expect(fragmentAt(moved, f, fromLocal(f, p))).toBe(0); // へこみの範囲の中
      expect(distance(p, scale(REVERSE_HILL_SACHS.dir, 25) as Vec3)).toBeLessThan(6);
    });
  }
});
