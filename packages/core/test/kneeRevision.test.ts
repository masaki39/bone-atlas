import { describe, expect, it } from "vitest";
import { kneeFemur, kneeTibia } from "../src/fracture";
import { SCENARIOS, scenarioStages } from "../src/scenarios";

describe("two-stage revision of an infected knee replacement", () => {
  const parts = (stage: "implant" | "open" | "spacer") => [kneeFemur("L", stage), kneeTibia("L", { varus: 5, correction: 2, stage })[0]].map((x) => x.fragments.slice(0, -1));

  it("removes every component, then fills the same space with cement", () => {
    for (const p of parts("open")) expect(p.every((x) => x.removed && !x.material)).toBe(true);
    // 脛骨の最後の 1 つは、矯正のために余分に切った骨
    const [femur, tibia] = parts("spacer");
    expect(femur.every((x) => x.material === "cement")).toBe(true);
    expect(tibia.map((x) => x.material)).toEqual(["cement", "cement", undefined]);
    expect(parts("implant")[1].map((x) => x.material)).toEqual(["polyethylene", "metal", undefined]);
  });

  it("keeps the limb still from removal to the new implant, and clears the pus first", () => {
    const stages = scenarioStages(SCENARIOS.find((s) => s.id === "two-stage-knee-revision")!);
    expect(stages.map((s) => s.jointLigaments?.length ?? 0)).toEqual([1, 0, 0, 0]);
    const shaft = stages.map((s) => s.fractures!.find((x) => x.bone === "tibia_L")!.fragments.at(-1));
    for (const x of shaft) expect(x).toEqual(shaft[0]);
  });
});
