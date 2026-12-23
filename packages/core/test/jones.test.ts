import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fragmentAt, jonesFracture, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("Jones fracture", () => {
  it("the fracture is about 2 cm from the end of the base, with the tuberosity on the near side", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `ray5_${s}`)!;
      const spec = jonesFracture(s)[0];
      expect(fragmentAt(spec, f, at(`metatarsal5_tuberosity_${s}`))).toBe(0);
      expect(fragmentAt(spec, f, at(`metatarsal5_head_${s}`))).toBe(1);
      expect(toLocal(f, at(`metatarsal5_tuberosity_${s}`))[0]).toBeGreaterThan(4);
      expect(f.up[1]).toBeGreaterThan(0.9);
    }
  });

  it("the screw stays inside the bone with room for a 4.5 mm diameter, and its threads lie beyond the fracture", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `ray5_${s}`)!;
      const spec = jonesFracture(s)[0];
      const g = geometry(`metatarsal5_${s}`);
      const [a, b] = [at(`jones_screw_entry_${s}`), at(`jones_screw_tip_${s}`)];
      const len = distance(a, b);
      expect(len).toBeGreaterThan(38);
      expect(len).toBeLessThan(54);
      const on = (x: number) => a.map((v, i) => v + ((b[i] - v) * x) / len) as Vec3;
      for (let x = 8; x <= len; x += 4) {
        expect(insideMesh(g, on(x)), `${s} ${x}`).toBe(true);
        expect(distanceToSurface(g, on(x)), `${s} ${x}`).toBeGreaterThan(2.4);
      }
      // addLagScrew のねじ山は先端から 9 mm
      expect(fragmentAt(spec, f, on(len - 9 - 5))).toBe(1);
      expect(fragmentAt(spec, f, on(5))).toBe(0);
    }
  });

  it("the tendon passes behind and below the lateral malleolus and ends on the tuberosity", () => {
    for (const s of SIDES) {
      const p = Array.from({ length: 9 }, (_, i) => at(`peroneus_brevis${i + 1}_${s}`));
      const tip = at(`lateral_malleolus_${s}`);
      expect(p[2][2]).toBeLessThan(tip[2]);
      expect(Math.min(...p.map((q) => q[1]))).toBeLessThan(tip[1]);
      expect(distance(p[8], at(`metatarsal5_tuberosity_${s}`))).toBeLessThan(3);
      for (const q of p.slice(0, 8)) for (const b of ["fibula", "calcaneus", "cuboid", "metatarsal5"]) expect(insideMesh(geometry(`${b}_${s}`), q), `${b} ${s}`).toBe(false);
    }
  });
});
