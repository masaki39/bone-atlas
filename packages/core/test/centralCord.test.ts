import { describe, expect, it } from "vitest";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { measureById } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { atlas } from "./helpers";

describe("central cord injury", () => {
  const s = SCENARIO_BY_ID["central-cord-injury"];
  const lordosis = (x: typeof s.before) => Math.abs(measureById("CL").compute(posedLookup(atlas, x.pose ?? {})));

  it("the neck extends for a moment and springs back, so only the cord differs after the injury", () => {
    const [extended] = s.steps!;
    expect(lordosis(extended)).toBeGreaterThan(lordosis(s.before) + 15);
    expect(s.after.pose).toEqual(s.before.pose);
    expect({ ...s.after.soft, masses: undefined }).toEqual({ ...s.before.soft, masses: undefined });
    expect(s.after.soft?.masses?.map((m) => m.site)).toEqual(["intramedullary"]);
  });

  it("the cord is pinched hardest while the neck is extended", () => {
    const c = (x: typeof s.before) => x.soft!.cordCompression!.C5;
    expect(c(s.steps![0])).toBeLessThan(c(s.before));
  });
});
