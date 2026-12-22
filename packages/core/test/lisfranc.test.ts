import { describe, expect, it } from "vitest";
import { lisfrancInjury } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const rest = (id: string) => atlas.landmark(id).position;

describe("Lisfranc injury", () => {
  for (const side of ["L", "R"] as const) {
    it(`${side}: rays 2–5 leave the first ray and the tarsal bones, and come back when reduced`, () => {
      const g = posedLookup(atlas, {}, [], lisfrancInjury(side, { lateral: 6, dorsal: 3 }));
      const back = posedLookup(atlas, {}, [], lisfrancInjury(side));
      for (const id of ["metatarsal2_head", "tmt3_plate5", "tmt4_wire_entry", "tmt5_wire_entry"].map((x) => `${x}_${side}`)) {
        expect(distance(g(id), rest(id)), id).toBeCloseTo(Math.hypot(6, 3), 3);
        expect(distance(back(id), rest(id)), id).toBeCloseTo(0, 6);
      }
      for (const id of ["metatarsal1_head", "lisfranc_screw_entry", "tmt2_plate1", "tmt5_wire_tip"].map((x) => `${x}_${side}`)) expect(distance(g(id), rest(id)), id).toBeCloseTo(0, 6);
      const gap = (at: typeof g) => distance(at(`lisfranc_screw_entry_${side}`), at(`lisfranc_screw_tip_${side}`));
      expect(gap(g)).toBeGreaterThan(gap(back) + 3);
    });

    it(`${side}: the Lisfranc screw keeps to the bone`, () => {
      expect(atlas.landmark(`lisfranc_screw_entry_${side}`).meta!.clearance).toBeGreaterThan(1.75);
    });
  }
});
