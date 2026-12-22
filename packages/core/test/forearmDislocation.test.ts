import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, galeazziFracture, limbAxes, monteggiaFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { PointLookup, Vec3 } from "../src/types";
import { add, cross, distance, dot, normalize, scale, sub } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const rest = (id: string) => atlas.landmark(id).position;
/** 小頭の中心から、橈骨頸部の軸までの距離 */
const offLine = (g: PointLookup, s: string) => {
  const head = g(`radial_head_center_${s}`);
  const u = normalize(sub(head, g(`radial_neck_axis_${s}`)));
  const w = cross(sub(g(`capitellum_center_${s}`), head), u);
  return Math.sqrt(dot(w, w));
};

describe("Monteggia and Galeazzi fractures", () => {
  it("the radial neck axis passes through the capitellum, and misses it after a Monteggia fracture", () => {
    for (const s of SIDES) {
      expect(offLine(rest, s)).toBeLessThan(4);
      expect(offLine(posedLookup(atlas, {}, [], monteggiaFracture(s)), s)).toBeGreaterThan(12);
      expect(offLine(posedLookup(atlas, {}, [], monteggiaFracture(s, 0)), s)).toBeCloseTo(offLine(rest, s), 6);
    }
  });

  it("Monteggia: the radial head goes forward clear of the humerus; the wrist stays joined; the olecranon stays", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], monteggiaFracture(s));
      const [head, neck] = [g(`radial_head_center_${s}`), g(`radial_neck_axis_${s}`)];
      expect(head[2] - rest(`radial_head_center_${s}`)[2]).toBeGreaterThan(18);
      const up = normalize(sub(head, neck));
      for (const d of [0, 5, 9]) expect(insideMesh(geometry(`humerus_${s}`), add(head, scale(up, d)) as Vec3)).toBe(false);
      expect(distance(g(`ulnar_head_${s}`), g(`radial_ulnar_corner_${s}`))).toBeCloseTo(distance(rest(`ulnar_head_${s}`), rest(`radial_ulnar_corner_${s}`)), 3);
      expect(distance(g(`olecranon_tip_${s}`), rest(`olecranon_tip_${s}`))).toBeCloseTo(0, 6);
    }
  });

  it("Galeazzi: the radius shortens and shifts to the palm side while the ulna stays", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], galeazziFracture(s));
      const axes = limbAxes(atlas, `radius_${s}`)!;
      const d = sub(g(`radial_ulnar_corner_${s}`), rest(`radial_ulnar_corner_${s}`));
      expect(dot(d, axes.ant)).toBeGreaterThan(9);
      expect(dot(d, axes.up)).toBeGreaterThan(5);
      expect(distance(g(`ulnar_head_${s}`), rest(`ulnar_head_${s}`))).toBeCloseTo(0, 6);
      expect(distance(g(`radial_head_center_${s}`), rest(`radial_head_center_${s}`))).toBeCloseTo(0, 6);
    }
  });

  it("three screws on each side of the fracture, ending at the far cortex", () => {
    for (const s of SIDES) {
      for (const [spec, plate] of [[monteggiaFracture(s, 0)[0], "monteggia_plate"], [galeazziFracture(s, 0)[0], "galeazzi_plate"]] as const) {
        const axes = fractureAxes(atlas, spec)!;
        for (const i of [1, 2, 3, 5, 6, 7]) {
          const [a, b] = [rest(`${plate}${i}_${s}`), rest(`${plate}${i}_tip_${s}`)];
          expect([fragmentAt(spec, axes, a), fragmentAt(spec, axes, b)], `${plate}${i}_${s}`).toEqual(i < 4 ? [0, 0] : [1, 1]);
          expect(insideMesh(geometry(spec.bone), scale(add(a, b), 0.5) as Vec3)).toBe(true);
          expect(distance(a, b)).toBeGreaterThan(8);
        }
      }
    }
  });
});
