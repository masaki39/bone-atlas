import { describe, expect, it } from "vitest";
import { distance } from "../src/vec";
import { fragmentAt, fractureAxes, fracturedPoint, glenoidFracture } from "../src/fracture";
import { atlas } from "./helpers";

describe("glenoid fracture (Ideberg II)", () => {
  it("separates the lower glenoid, and the fixation spans the fracture", () => {
    for (const s of ["L", "R"] as const) {
      const spec = glenoidFracture(s)[0];
      const f = fractureAxes(atlas, spec)!;
      const part = (id: string) => fragmentAt(spec, f, atlas.landmark(`${id}_${s}`).position);
      expect(part("glenoid_inferior")).toBe(0);
      for (const id of ["glenoid_superior", "acromion_inferior", "cc_coracoid_top"]) expect(part(id)).toBe(1);
      for (const i of [5, 6, 7]) expect([part(`glenoid_plate${i}`), part(`glenoid_plate${i}_tip`)]).toEqual([0, 0]);
      for (const i of [1, 2, 3]) expect([part(`glenoid_plate${i}`), part(`glenoid_plate${i}_tip`)]).toEqual([1, 1]);
      expect([part("glenoid_lag_entry"), part("glenoid_lag_tip")]).toEqual([0, 1]);
      const p = atlas.landmark(`glenoid_inferior_${s}`).position;
      const moved = fracturedPoint(glenoidFracture(s, { down: 7, medial: 2, tilt: 8 }), atlas, `scapula_${s}`, p);
      expect(distance(p, moved)).toBeGreaterThan(5); // 関節面に段差ができる
      expect(moved[1]).toBeLessThan(p[1] - 4);
    }
  });
});
