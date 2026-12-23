import { describe, expect, it } from "vitest";
import { atypicalFemoralFracture, bendPoint, fractureAxes, fracturedPoint, fragmentAt } from "../src/fracture";
import { refineMesh } from "../src/refine";
import { add, distance, scale } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

describe("atypical femoral fracture", () => {
  for (const s of ["L", "R"] as const) {
    const whole = atypicalFemoralFracture(s);
    const f = fractureAxes(atlas, whole)!;
    const at = (l: number, u: number, a: number): Vec3 => add(add(add(f.origin, scale(f.left, l)), scale(f.up, u)), scale(f.ant, a));

    it(`${s}: 外側の皮質だけが厚くなり、内側と離れた所は動かない`, () => {
      const moved = (l: number, u: number) => distance(bendPoint(whole, f, at(l, u, 0)), at(l, u, 0));
      expect(moved(14, -110)).toBeCloseTo(4, 3);
      expect(moved(14, -100)).toBeGreaterThan(1);
      expect(moved(-14, -110)).toBeLessThan(1e-9);
      expect(moved(14, -140)).toBeLessThan(1e-9);
    });

    it(`${s}: 骨折線は外側で横、内側では下へ傾き、とげが近位の骨片に付く`, () => {
      const broken = atypicalFemoralFracture(s, { broken: {} });
      const part = (l: number, u: number) => fragmentAt(broken, f, at(l, u, 0));
      expect([part(12, -109), part(12, -111)]).toEqual([1, 0]);
      expect([part(-12, -115), part(-12, -121)]).toEqual([1, 0]);
    });

    it(`${s}: 不完全骨折では、裂け目の上も下も動かない`, () => {
      const crack = atypicalFemoralFracture(s, { crack: true });
      for (const id of ["femoral_head_center", "medial_epicondyle"]) {
        const { position } = atlas.landmark(`${id}_${s}`);
        expect(distance(fracturedPoint([crack], atlas, `femur_${s}`, position), position)).toBeLessThan(1e-6);
      }
    });
  }
});

it("refineMesh は、中点が範囲の外にある長い辺も、範囲を通るなら割れる", () => {
  const g = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 100, 0]), index: new Uint32Array([0, 1, 2]) };
  const near = (p: Vec3, half: number) => Math.hypot(...p) - (half > 5 ? half : 0) < 5;
  const r = refineMesh(g, near, 2);
  const ys = [...r.positions].filter((_, i) => i % 3 === 1 && r.positions[i - 1] === 0).sort((a, b) => a - b);
  expect(ys[1]).toBeLessThanOrEqual(2);
});
