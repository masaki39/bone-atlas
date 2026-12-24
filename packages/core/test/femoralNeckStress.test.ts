import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { femoralNeckStress, fractureAxes, fragmentAt } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

/** 前から見た面の中で、骨の中にある骨折線の格子点 */
const line = (side: "L" | "R", at: "compression" | "tension", length: number) => {
  const spec = femoralNeckStress(side, at, length);
  const f = fractureAxes(atlas, spec)!;
  const out: [number, number][] = [];
  for (let l = -40; l <= 20; l += 0.7) for (let u = -30; u <= 40; u += 0.7) {
    const p = fromLocal(f, [l, u, -8.7]) as Vec3;
    if (fragmentAt(spec, f, p) === 0 && insideMesh(geometry(`femur_${side}`), p)) out.push([l, u]);
  }
  return out;
};

describe("大腿骨頸部の疲労骨折", () => {
  it("圧迫側は下の縁から、緊張側は上の縁から入り、頸部の途中で止まる", () => {
    for (const s of ["L", "R"] as const) {
      const [low, high] = [line(s, "compression", 14), line(s, "tension", 13)];
      expect(low.length).toBeGreaterThan(5);
      expect(high.length).toBeGreaterThan(5);
      expect(Math.max(...low.map((p) => p[1]))).toBeLessThan(Math.min(...high.map((p) => p[1])));
    }
  });

  it("手術の対象では、線が頸部の幅の半分を超え、向かいの縁には届かない", () => {
    const span = (length: number) => {
      const p = line("L", "compression", length).map(([l, u]) => l * 0.694 + u * 0.72);
      return Math.max(...p) - Math.min(...p);
    };
    const width = span(80);
    expect(span(14) / width).toBeLessThan(0.5);
    expect(span(25) / width).toBeGreaterThan(0.5);
    expect(span(25) / width).toBeLessThan(0.8);
  });
});
