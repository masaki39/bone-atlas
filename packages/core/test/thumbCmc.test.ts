import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fractureAxes, moveFragment, thumbCmcArthritis } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance, normalize, sub } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const SICK = { lateral: 5, dorsal: 2.5, proximal: 1, adduction: 14, hyperextension: 25 };
const angle = (a: Vec3, b: Vec3) => (Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * 180) / Math.PI;

describe("thumb carpometacarpal arthritis", () => {
  it("the base moves radially and dorsally while the head moves towards the index finger", () => {
    for (const s of SIDES) {
      const [, mc] = thumbCmcArthritis(s, SICK);
      const f = fractureAxes(atlas, mc)!;
      const local = (id: string) => [toLocal(f, at(`${id}_${s}`)), toLocal(f, moveFragment(mc.fragments[0], f, at(`${id}_${s}`)))];
      const [b0, b1] = local("cmc_tunnel_entry");
      expect(b1[0] - b0[0]).toBeCloseTo(5, 0);
      expect(b1[2] - b0[2]).toBeCloseTo(-2.5, 0);
      const [h0, h1] = local("thumb_mp");
      expect(h1[0] - h0[0]).toBeLessThan(-2);
    }
  });

  it("the phalanges stay joined to the metacarpal head and bend back by the given angle", () => {
    for (const s of SIDES) {
      const [, mc, finger] = thumbCmcArthritis(s, SICK);
      const f = fractureAxes(atlas, mc)!;
      expect(fractureAxes(atlas, finger)).toEqual(f);
      const mp = at(`thumb_mp_${s}`);
      const [a, b] = [moveFragment(mc.fragments[0], f, mp), moveFragment(finger.fragments[0], f, mp)];
      expect(distance(a, b)).toBeLessThan(0.8);
      const along = (x: typeof mc) => {
        const p = at(`thumb_axis_${s}`);
        return normalize(sub(moveFragment(x.fragments[0], f, p), moveFragment(x.fragments[0], f, mp)));
      };
      expect(angle(along(mc), along(finger))).toBeCloseTo(25, 0);
    }
  });

  it("nothing moves with all values at zero, and the trapezium can be removed", () => {
    for (const x of thumbCmcArthritis("L")) for (const v of [...(x.fragments[0].rotate ?? []), ...(x.fragments[0].shift ?? [])]) expect(Math.abs(v)).toBeLessThan(1e-9);
    expect(thumbCmcArthritis("L", { excised: true })[0].fragments[0].removed).toBe(true);
  });

  it("the tunnel runs inside the metacarpal, and the tendon stays outside the bones", () => {
    for (const s of SIDES) {
      const g = geometry(`metacarpal1_${s}`);
      const [a, b] = [at(`cmc_tunnel_entry_${s}`), at(`cmc_tunnel_exit_${s}`)];
      expect(distance(a, b)).toBeGreaterThan(8);
      expect(distance(a, b)).toBeLessThan(16);
      for (const t of [0.3, 0.5, 0.7]) expect(insideMesh(g, a.map((v, i) => v + (b[i] - v) * t) as Vec3)).toBe(true);
      for (let i = 1; i <= 7; i++) for (const bone of ["radius", "scaphoid", "trapezium", "trapezoid"]) expect(insideMesh(geometry(`${bone}_${s}`), at(`fcr${i}_${s}`)), `${bone} ${i}`).toBe(false);
      expect(distanceToSurface(geometry(`metacarpal2_${s}`), at(`fcr8_${s}`))).toBeLessThan(0.5);
    }
  });
});
