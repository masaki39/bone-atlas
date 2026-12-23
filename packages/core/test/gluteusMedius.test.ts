import { describe, expect, it } from "vitest";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("gluteus medius repair", () => {
  it("anchors start on the lateral trochanter near the tendon and run medially and down into the bone", () => {
    for (const s of ["L", "R"] as const) {
      const side = s === "L" ? 1 : -1;
      const { positions: P } = geometry(`femur_${s}`);
      const near = (p: Vec3) => Math.min(...Array.from({ length: P.length / 3 }, (_, i) => distance(p, [P[3 * i], P[3 * i + 1], P[3 * i + 2]])));
      const foot = atlas.landmark(`gluteus_medius8_${s}`).position;
      for (const i of [1, 2]) {
        const [a, b] = ["", "_tip"].map((x) => atlas.landmark(`gluteus_anchor${i}${x}_${s}`).position);
        expect(distance(a, foot)).toBeLessThan(16);
        expect(near(a)).toBeLessThan(6);
        expect((a[0] - b[0]) * side).toBeGreaterThan(8);
        expect(b[1]).toBeLessThan(a[1]);
      }
    }
  });
});
