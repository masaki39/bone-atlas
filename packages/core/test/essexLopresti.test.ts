import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { DRUJ_PINS, essexLopresti, limbAxes } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;

describe("Essex-Lopresti injury", () => {
  it("the radius moves about 6 mm proximally and to the palm side at the wrist, and the ulna stays", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      const move = (id: string, amount: number) => {
        const [a, b] = [posedLookup(atlas, {}), posedLookup(atlas, {}, [], essexLopresti(s, { amount }))].map((g) => toLocal(f, g(`${id}_${s}`)));
        return b.map((v, i) => v - a[i]);
      };
      const [, up, ant] = move("radial_styloid", 1);
      expect(up).toBeGreaterThan(5);
      expect(up).toBeLessThan(7.5);
      expect(ant).toBeGreaterThan(2);
      expect(Math.hypot(...move("ulnar_styloid", 1))).toBeCloseTo(0, 6);
      expect(Math.hypot(...move("radial_styloid", 0))).toBeCloseTo(0, 6);
    }
  });

  it("each wire passes through the ulna and into the radius", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      for (const [a, b] of DRUJ_PINS) {
        const pts = Array.from({ length: 100 }, (_, i) => fromLocal(f, a.map((v, k) => v + ((b[k] - v) * i) / 99) as Vec3));
        const mm = Math.abs(b[0] - a[0]) / 99;
        for (const bone of ["ulna", "radius"]) expect(pts.filter((p) => insideMesh(geometry(`${bone}_${s}`), p)).length * mm, `${bone}_${s}`).toBeGreaterThan(8);
      }
    }
  });
});
