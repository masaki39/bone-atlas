import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { limbAxes, NAVICULAR_STRESS } from "../src/fracture";
import { distance, dot, normalize, sub } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("navicular stress fracture", () => {
  it("lies in the central third and the screws cross it almost at right angles", () => {
    const n = normalize(NAVICULAR_STRESS.n as Vec3);
    const k = NAVICULAR_STRESS.k / Math.hypot(...NAVICULAR_STRESS.n);
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `navicular_${s}`)!;
      const { positions: P } = geometry(`navicular_${s}`);
      const along = Array.from({ length: P.length / 3 }, (_, i) => dot(n, toLocal(f, [P[3 * i], P[3 * i + 1], P[3 * i + 2]])));
      const [lo, hi] = [Math.min(...along), Math.max(...along)];
      expect((k - lo) / (hi - lo)).toBeGreaterThan(1 / 3);
      expect((k - lo) / (hi - lo)).toBeLessThan(2 / 3);
      const line = [1, 2].map((i) => ["entry", "tip"].map((e) => toLocal(f, atlas.landmark(`navicular_screw${i}_${e}_${s}`).position)));
      for (const [a, b] of line) {
        expect(dot(n, a)).toBeGreaterThan(k + 5); // 外側から
        expect(dot(n, b)).toBeLessThan(k - 5); // 内側へ
        expect(-dot(n, normalize(sub(b, a)))).toBeGreaterThan(0.85);
      }
      expect(distance(line[0][0], line[1][0])).toBeGreaterThan(5);
    }
  });
});
