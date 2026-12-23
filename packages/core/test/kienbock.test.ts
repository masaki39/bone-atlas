import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fragmentAt, kienbockWrist, limbAxes } from "../src/fracture";
import { distalRadius } from "../src/measures";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const variance = (s: "L" | "R", look: (id: string) => Vec3 = at) => distalRadius(look, s).variance;

describe("Kienböck disease and radial shortening", () => {
  it("the proximal surface of the lunate sinks while the other carpal bones stay in place (stage IIIA)", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      const p = posedLookup(atlas, {}, [], kienbockWrist(s));
      const u = (id: string) => toLocal(f, p(id))[1] - toLocal(f, at(id))[1];
      expect(u(`lunate_axis_prox_${s}`)).toBeLessThan(-1);
      for (const id of ["scaphoid_axis_prox", "metacarpal5_base"]) expect(u(`${id}_${s}`), id).toBeCloseTo(0, 6);
    }
  });

  it("removing 2 mm from the radius moves the ulnar variance up by about 2 mm", () => {
    for (const s of SIDES) {
      const cut = posedLookup(atlas, {}, [], kienbockWrist(s, { cut: 2, closed: true }));
      const before = posedLookup(atlas, {}, [], kienbockWrist(s));
      expect(variance(s, before)).toBeLessThan(-1);
      expect(variance(s, cut) - variance(s, before)).toBeCloseTo(2, 0);
      expect(Math.abs(variance("L", posedLookup(atlas, {}, [], kienbockWrist("L", { cut: 2, closed: true }))))).toBeLessThan(0.3);
    }
  });

  it("no plate screw enters the osteotomy, with three on each side", () => {
    for (const s of SIDES) {
      const spec = kienbockWrist(s, { cut: 2 }).find((x) => x.bone === `radius_${s}`)!;
      const f = limbAxes(atlas, `radius_${s}`)!;
      const side = [1, 2, 3, 5, 6, 7].map((i) => ["", "_tip"].map((e) => fragmentAt(spec, f, at(`galeazzi_plate${i}${e}_${s}`))));
      expect(side).toEqual([[0, 0], [0, 0], [0, 0], [2, 2], [2, 2], [2, 2]]);
    }
  });
});
