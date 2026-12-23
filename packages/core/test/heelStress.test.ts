import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { calcanealStressFracture, fractureAxes, fragmentAt } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("calcaneal stress fracture", () => {
  it("crosses the upper back part of the heel bone without reaching its floor", () => {
    for (const s of ["L", "R"] as const) {
      const spec = calcanealStressFracture(s);
      const f = fractureAxes(atlas, spec)!;
      const { positions: P } = geometry(`calcaneus_${s}`);
      const points = Array.from({ length: P.length / 3 }, (_, i): Vec3 => [P[3 * i], P[3 * i + 1], P[3 * i + 2]]);
      const local = points.map((p) => toLocal(f, p));
      const back = Math.min(...local.map((q) => q[2]));
      const floor = Math.min(...local.map((q) => q[1]));
      const band = local.filter((_, i) => fragmentAt(spec, f, points[i]) === 0);
      expect(band.length).toBeGreaterThan(0);
      for (const q of band) {
        expect(q[2] - back).toBeGreaterThan(8);
        expect(q[2] - back).toBeLessThan(22);
        expect(q[1] - floor).toBeGreaterThan(8);
      }
    }
  });
});
