import { describe, expect, it } from "vitest";
import { forearmShaftFracture, limbAxes } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { distance, dot, sub } from "../src/vec";
import { atlas } from "./helpers";

const rest = (id: string) => atlas.landmark(id).position;

describe("forearm shaft", () => {
  for (const side of ["L", "R"] as const) {
    it(`${side}: the distal radius, ulna and hand move together, the proximal parts stay`, () => {
      const g = posedLookup(atlas, {}, [], forearmShaftFracture(side, { shortening: 12, dorsal: 9, medial: 8 }));
      const axes = limbAxes(atlas, `radius_${side}`)!;
      for (const id of ["radial_styloid", "ulnar_styloid", "metacarpal3_head"].map((x) => `${x}_${side}`)) {
        const d = sub(g(id), rest(id));
        expect(dot(d, axes.up), id).toBeCloseTo(12, 3);
        expect(dot(d, axes.ant), id).toBeCloseTo(-9, 3);
        expect(dot(d, axes.left), id).toBeCloseTo(-8, 3);
      }
      for (const id of ["olecranon_tip", "radius_plate1", "ulna_plate1"].map((x) => `${x}_${side}`)) expect(distance(g(id), rest(id)), id).toBeCloseTo(0, 6);
    });

    it(`${side}: three screws on each side of both fractures`, () => {
      const g = posedLookup(atlas, {}, [], forearmShaftFracture(side, { shortening: 12 }));
      for (const bone of ["radius", "ulna"]) {
        for (const i of [1, 2, 3, 5, 6, 7]) {
          for (const id of [`${bone}_plate${i}_${side}`, `${bone}_plate${i}_tip_${side}`]) expect(distance(g(id), rest(id)), id).toBeCloseTo(i < 4 ? 0 : 12, 3);
        }
      }
    });
  }

  it("plating restores the bones exactly", () => {
    const s = SCENARIOS.find((x) => x.id === "forearm-plating")!;
    expect(distance(posedLookup(atlas, {}, [], s.after.fractures)("radial_styloid_L"), rest("radial_styloid_L"))).toBeCloseTo(0, 6);
  });
});
