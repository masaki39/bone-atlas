import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, moveFragment, proximalPhalanxFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("proximal phalanx fracture", () => {
  it("the distal fragment tilts back with the rest of the finger, so the apex points to the palm", () => {
    for (const s of SIDES) {
      const [spec] = proximalPhalanxFracture(s, { extension: 28 });
      const f = fractureAxes(atlas, spec)!;
      expect(fragmentAt(spec, f, at(`flexor_A1_b_${s}`))).toBe(0);
      const tip = at(`fdp14_${s}`);
      expect(fragmentAt(spec, f, tip)).toBe(1);
      expect(moveFragment(spec.fragments[1], f, tip)[2]).toBeLessThan(tip[2] - 10);
    }
  });

  it("the wires stay inside the bone, cross beyond the fracture and do not touch each other", () => {
    for (const s of SIDES) {
      const bone = geometry(`finger2_${s}`);
      const [spec] = proximalPhalanxFracture(s);
      const f = fractureAxes(atlas, spec)!;
      const point = (i: number, t: number) => {
        const [a, b] = [at(`phalanx_wire${i}_${s}`), at(`phalanx_wire${i}_tip_${s}`)];
        return a.map((v, k) => v + (b[k] - v) * t) as Vec3;
      };
      for (const i of [1, 2]) {
        for (let t = 0.3; t <= 1; t += 0.05) {
          expect(insideMesh(bone, point(i, t))).toBe(true);
          expect(distanceToSurface(bone, point(i, t))).toBeGreaterThan(0.4);
        }
        expect(fragmentAt(spec, f, point(i, 0.25))).toBe(0);
        expect(fragmentAt(spec, f, point(i, 1))).toBe(1);
      }
      const steps = Array.from({ length: 101 }, (_, i) => i / 100);
      const gaps = steps.flatMap((t) => steps.map((u) => ({ t, d: Math.hypot(...point(1, t).map((v, k) => v - point(2, u)[k])) })));
      const near = gaps.reduce((a, b) => (b.d < a.d ? b : a));
      expect(near.d).toBeGreaterThan(1);
      expect(fragmentAt(spec, f, point(1, near.t))).toBe(1);
    }
  });
});
