import { describe, expect, it } from "vitest";
import { comminutedRadialHead, fractureAxes, fragmentAt, moveFragment, radialHeadFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const along = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec3;

describe("radial head", () => {
  it("the front outer fragment sinks and the shaft stays", () => {
    for (const s of SIDES) {
      const spec = radialHeadFracture(s, { drop: 3 });
      const f = fractureAxes(atlas, spec)!;
      const p = at(`radial_head_screw1_entry_${s}`);
      expect(fragmentAt(spec, f, p)).toBe(0);
      expect(moveFragment(spec.fragments[0], f, p)[1]).toBeLessThan(p[1] - 1.5);
      expect(fragmentAt(spec, f, at(`radial_neck_axis_${s}`))).toBe(1);
    }
  });

  it("the screws cross the fracture, are buried, and stop inside the far cortex", () => {
    for (const s of SIDES) {
      const spec = radialHeadFracture(s);
      const f = fractureAxes(atlas, spec)!;
      const radius = geometry(`radius_${s}`);
      for (const i of [1, 2]) {
        const [a, b] = [at(`radial_head_screw${i}_entry_${s}`), at(`radial_head_screw${i}_tip_${s}`)];
        expect([fragmentAt(spec, f, a), fragmentAt(spec, f, b)]).toEqual([0, 1]);
        for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1]) expect(insideMesh(radius, along(a, b, t))).toBe(true);
        for (const t of [0.2, 0.4, 0.6, 0.8]) expect(distanceToSurface(radius, along(a, b, t))).toBeGreaterThan(1.5);
      }
    }
  });

  it("the stem of the prosthesis stays inside the neck", () => {
    for (const s of SIDES) {
      const f = fractureAxes(atlas, comminutedRadialHead(s))!;
      const radius = geometry(`radius_${s}`);
      for (const u of [-12, -18, -24, -30]) {
        const p = f.origin.map((v, i) => v + f.up[i] * u) as Vec3;
        expect(insideMesh(radius, p)).toBe(true);
        expect(distanceToSurface(radius, p)).toBeGreaterThan(4.5);
      }
    }
  });
});
