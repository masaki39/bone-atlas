import { describe, expect, it } from "vitest";
import { LEVINE_EDWARDS, levineEdwards, type LevineEdwardsType } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const rest = posedLookup(atlas, {});
const posed = (type: LevineEdwardsType) => {
  const { joints, fracture } = levineEdwards(type);
  return posedLookup(atlas, { joints }, [], [fracture]);
};
const moved = (type: LevineEdwardsType, id: string) => distance(posed(type)(id), rest(id));

describe("Levine–Edwards classification", () => {
  it("the arch stays on C3 while the body moves, except in type III", () => {
    for (const type of ["I", "II", "IIa"] as const) {
      expect(moved(type, "C2_spinous")).toBeLessThan(1.5);
      expect(moved(type, "C2_dens_tip")).toBeGreaterThan(1.5);
    }
    expect(moved("III", "C2_spinous")).toBeGreaterThan(5);
  });

  it("the shift and tilt of each type match its definition", () => {
    const t = LEVINE_EDWARDS;
    expect([t.I.shift <= 3, t.I.flexion]).toEqual([true, 0]);
    for (const type of ["II", "III"] as const) expect([t[type].shift > 3, t[type].flexion > 11]).toEqual([true, true]);
    expect([t.IIa.shift < 3, t.IIa.flexion > t.II.flexion]).toEqual([true, true]);
  });

  it("the canal widens at the level of the fracture as the body leaves the arch", () => {
    const depth = (get: typeof rest) => distance(get("C2_canal_ant"), get("C2_canal_post"));
    for (const type of ["I", "II", "IIa"] as const) expect(depth(posed(type))).toBeGreaterThan(depth(rest));
  });
});
