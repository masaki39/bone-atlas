import { describe, expect, it } from "vitest";
import type { Local } from "../src/anatomy";
import { schatzkerFracture, type SchatzkerType } from "../src/fracture";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";

/** 点の入る骨片と、その動き */
const at = (type: SchatzkerType, p: Local) => schatzkerFracture("L", type).fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))!;
const moved = (type: SchatzkerType, p: Local) => (at(type, p).shift ?? [0, 0, 0]).some((x) => x !== 0);

const LATERAL_RIM: Local = [31, 2, 3];
const LATERAL_JOINT: Local = [14, 5, 3];
const MEDIAL: Local = [-22, 0, 3];
const EMINENCE_BASE: Local = [1, -25, 3];
const SHAFT: Local = [4, -110, 3];

describe("Schatzker classification", () => {
  it("each type moves its own part of the plateau", () => {
    const parts = (type: SchatzkerType) => [LATERAL_RIM, LATERAL_JOINT, MEDIAL, EMINENCE_BASE, SHAFT].map((p) => moved(type, p));
    expect(parts(1)).toEqual([true, false, false, false, false]);
    expect(parts(2)).toEqual([true, true, false, false, false]);
    expect(parts(3)).toEqual([false, true, false, false, false]);
    expect(parts(4)).toEqual([false, false, true, false, false]);
    expect(parts(5)).toEqual([true, true, true, false, false]);
    expect(parts(6)).toEqual([true, true, true, false, true]);
  });

  it("in type V the middle is one piece with the shaft, in type VI it is not", () => {
    expect(at(5, EMINENCE_BASE)).toEqual(at(5, SHAFT));
    expect(at(6, EMINENCE_BASE)).not.toEqual(at(6, SHAFT));
  });

  it("depression goes down, splits go outwards", () => {
    expect(at(2, LATERAL_JOINT).shift![1]).toBeLessThan(-5);
    for (const t of [1, 2, 5, 6] as const) expect(at(t, LATERAL_RIM).shift![0], `${t}`).toBeGreaterThan(0);
    for (const t of [4, 5, 6] as const) expect(at(t, MEDIAL).shift![0], `${t}`).toBeLessThan(0);
    expect(scenarioStages(SCENARIO_BY_ID["schatzker-classification"])).toHaveLength(7);
  });
});
