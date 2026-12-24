import { describe, expect, it } from "vitest";
import { vertebraFrame } from "../src/anatomy";
import { morphPoint, morphPointAll, morphsByBone } from "../src/deform";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { atlas } from "./helpers";

describe("two morphs on one vertebra", () => {
  const f = vertebraFrame(atlas, "T12")!;
  const wedge = { bone: "T12", kind: "wedge" as const, amount: 0.45 };
  const erosion = { bone: "T12", kind: "erosion" as const, endplate: "sup" as const, amount: 0.3 };

  it("applies both, in the same order however they are written", () => {
    const p = atlas.landmark("T12_sup_ant").position;
    const both = morphPointAll([wedge, erosion], f, p);
    expect(both).toEqual(morphPointAll([erosion, wedge], f, p));
    expect(both).not.toEqual(morphPoint(wedge, f, p));
    expect(morphsByBone([wedge, erosion]).get("T12")).toHaveLength(2);
  });

  it("the spine above still follows the wedge", () => {
    const top = (morphs: Parameters<typeof posedLookup>[4]) => posedLookup(atlas, {}, [], [], morphs)("T1_sup_ant");
    expect(top([wedge, erosion])).toEqual(top([wedge]));
    expect(top([erosion])).toEqual(top([]));
  });

  it("tuberculosis folds forward by about 24° and is straightened by the operation", () => {
    const s = SCENARIO_BY_ID["spinal-tuberculosis-debridement"];
    const [b, a] = [s.before, s.after].map((x) => s.measures[0].compute(posedLookup(atlas, x.pose ?? {}, x.cuts, [], x.morphs)));
    expect(b).toBeGreaterThan(20);
    expect(b).toBeLessThan(28);
    expect(Math.abs(a)).toBeLessThan(3);
  });
});
