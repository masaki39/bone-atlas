import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fracturedPoint, limbAxes } from "../src/fracture";
import { hemophilicKnee, SUBCHONDRAL_CYSTS } from "../src/hemophilicKnee";
import { atlas, geometry, signedDepth } from "./helpers";

describe("血友病性関節症の膝", () => {
  it("嚢胞は骨の中にあり、関節面の近くにある", () => {
    const f = limbAxes(atlas, "tibia_L")!;
    for (const bone of ["femur", "tibia"] as const) for (const { at, radius } of SUBCHONDRAL_CYSTS[bone]) {
      const depth = signedDepth(geometry(`${bone}_L`), fromLocal(f, at));
      expect(depth, `${bone} ${at}`).toBeGreaterThan(radius * 0.8);
      expect(Math.abs(at[1])).toBeLessThan(22);
    }
  });
  it("III 期まで脛骨は動かず、IV 期から上がる", () => {
    const id = "fibular_head_L";
    const y = (stage: 3 | 4 | 5) => fracturedPoint(hemophilicKnee("L", stage), atlas, "fibula_L", atlas.landmark(id).position)[1] - atlas.landmark(id).position[1];
    expect(y(3)).toBeCloseTo(0, 5);
    expect(y(4)).toBeGreaterThan(2);
    expect(y(5)).toBeGreaterThan(-1);
  });
});
