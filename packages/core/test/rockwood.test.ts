import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { limbAxes, rockwoodDislocation, SHOULDER_STRAPS, type RockwoodType } from "../src/fracture";
import { coracoclavicularDistance } from "../src/measures";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { atlas, distanceToSurface, geometry } from "./helpers";

const f = limbAxes(atlas, "clavicle_L")!;
const stages = scenarioStages(SCENARIO_BY_ID["rockwood-classification"]);
const posed = (type: 0 | RockwoodType) => posedLookup(atlas, {}, [], stages[type].fractures);
const wider = (type: RockwoodType) => (coracoclavicularDistance(posed(type), "L") / coracoclavicularDistance(posed(0), "L") - 1) * 100;
/** 鎖骨の外側端の動き (鎖骨の座標: 外側・上・前) */
const end = (type: RockwoodType) => {
  const [a, b] = ([0, type] as const).map((t) => toLocal(f, posed(t)("clavicle_lateral_end_L")));
  return b.map((x, i) => x - a[i]);
};

describe("Rockwood classification", () => {
  it("the coracoclavicular space widens within the range of each type", () => {
    expect(wider(1)).toBeCloseTo(0, 5);
    expect(wider(2)).toBeGreaterThan(5);
    expect(wider(2)).toBeLessThan(25);
    expect(wider(3)).toBeGreaterThan(25);
    expect(wider(3)).toBeLessThan(100);
    expect(wider(5)).toBeGreaterThan(100);
    expect(wider(5)).toBeLessThan(300);
  });

  it("the clavicle goes backwards in type IV and under the coracoid in type VI", () => {
    expect(end(4)[2]).toBeLessThan(-20);
    expect(Math.abs(end(4)[1])).toBeLessThan(5);
    const [under, top] = ["cc_coracoid_under_L", "cc_clavicle_top_L"].map((id) => toLocal(f, posed(6)(id))[1]);
    expect(top).toBeLessThan(under);
    expect(rockwoodDislocation("L", 6)).toHaveLength(3);
  });

  it("the ligaments start and end on the surface of their bones", () => {
    for (const { bones, front, back, name } of [...SHOULDER_STRAPS.acLigament, ...SHOULDER_STRAPS.ccLigaments])
      for (const line of [front, back]) {
        expect(distanceToSurface(geometry(`${bones[0]}_L`), fromLocal(f, line[0])), name).toBeLessThan(4);
        expect(distanceToSurface(geometry(`${bones[1]}_L`), fromLocal(f, line[line.length - 1])), name).toBeLessThan(4);
      }
  });
});
