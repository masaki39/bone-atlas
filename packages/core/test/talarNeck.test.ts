import { describe, expect, it } from "vitest";
import { talarNeckFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const rest = (id: string) => atlas.landmark(id).position;

describe("talar neck fracture", () => {
  for (const side of ["L", "R"] as const) {
    const id = (x: string) => `${x}_${side}`;

    it(`${side}: the head moves with the foot, and everything returns when reduced`, () => {
      const g = posedLookup(atlas, {}, [], talarNeckFracture(side, { plantar: 14, medial: 3, distal: 3, forward: 1 }));
      const back = posedLookup(atlas, {}, [], talarNeckFracture(side));
      for (const x of ["talar_medial_screw_entry", "talar_lateral_screw_entry", "calcaneal_tuberosity", "metatarsal1_head"].map(id)) {
        expect(distance(g(x), rest(x)), x).toBeCloseTo(Math.sqrt(19), 3);
      }
      for (const x of ["talar_medial_screw_entry", "talar_medial_screw_tip", "calcaneal_tuberosity"].map(id)) expect(distance(back(x), rest(x)), x).toBeCloseTo(0, 6);
      expect(distance(g(id("medial_malleolus")), rest(id("medial_malleolus")))).toBeCloseTo(0, 6);
    });

    it(`${side}: the back of the body rises as it tips into plantarflexion`, () => {
      const g = posedLookup(atlas, {}, [], talarNeckFracture(side, { plantar: 14 }));
      for (const x of ["talar_medial_screw_tip", "talar_lateral_screw_tip"].map(id)) expect(g(x)[1] - rest(x)[1], x).toBeGreaterThan(2);
    });

    it(`${side}: the screws stay in the bone and do not touch`, () => {
      for (const at of ["medial", "lateral"]) expect(atlas.landmark(id(`talar_${at}_screw_entry`)).meta!.clearance).toBeGreaterThan(1.75);
      const along = (at: string) => {
        const [a, b] = [rest(id(`talar_${at}_screw_entry`)), rest(id(`talar_${at}_screw_tip`))];
        return Array.from({ length: 21 }, (_, i) => a.map((v, j) => v + ((b[j] - v) * i) / 20) as [number, number, number]);
      };
      const lateral = along("lateral");
      expect(Math.min(...along("medial").flatMap((p) => lateral.map((q) => distance(p, q))))).toBeGreaterThan(4);
    });
  }
});
