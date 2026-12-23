import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fragmentAt, limbAxes, ROLANDO_PLATE, rolandoFracture, thumbRayPoint } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("Rolando fracture (%s)", (side) => {
  const f = limbAxes(atlas, `metacarpal1_${side}`)!;
  const bone = geometry(`metacarpal1_${side}`);
  const [spec] = rolandoFracture(side, { sink: 3.5, spread: 2.5, adduction: 10 });
  const world = (p: readonly number[]) => fromLocal(f, p as unknown as Vec3) as Vec3;

  it("splits the base into two joint fragments and leaves the shaft whole", () => {
    const count = [0, 0, 0];
    for (let x = 0; x <= 40; x++) for (let r = -8; r <= 8; r++) for (let p = -8; p <= 8; p++) {
      const q = world(thumbRayPoint(x, r, p));
      if (!insideMesh(bone, q)) continue;
      const i = fragmentAt(spec, f, q);
      count[i]++;
      if (x > 14) expect(i).toBe(2);
      if (x < 9) expect(i).not.toBe(2);
    }
    for (const n of count) expect(n).toBeGreaterThan(150);
    const [a, b] = count;
    expect(Math.max(a, b) / Math.min(a, b)).toBeLessThan(2.5);
  });

  it("lays the plate on the bone and passes the head screws through both joint fragments", () => {
    for (const p of ROLANDO_PLATE.points) expect(distanceToSurface(bone, world(p))).toBeLessThan(1.5);
    for (const p of ROLANDO_PLATE.tips) expect(distanceToSurface(bone, world(p))).toBeLessThan(2);
    for (const [entry, tip] of ROLANDO_PLATE.head) {
      expect(insideMesh(bone, world(tip))).toBe(true);
      expect([entry, tip].map((p) => fragmentAt(spec, f, world(p)))).toEqual([0, 1]);
    }
  });
});
