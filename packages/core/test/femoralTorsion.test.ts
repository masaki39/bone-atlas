import { describe, expect, it } from "vitest";
import { femoralTorsion, fracturedPoint } from "../src/fracture";
import { femoralAnteversion } from "../src/measures";
import type { Side } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("大腿骨の前捻 (%s)", (side) => {
  const angle = (m: Parameters<typeof femoralTorsion>[1]) => {
    const specs = femoralTorsion(side, m);
    return femoralAnteversion((id) => fracturedPoint(specs, atlas, atlas.landmark(id).bone, atlas.landmark(id).position), side);
  };

  it("ねじれを増やした分だけ前捻角が増え、骨切りで直した分だけ減る", () => {
    const normal = angle({});
    expect(normal).toBeGreaterThan(5);
    expect(normal).toBeLessThan(20);
    expect(angle({ excess: 25 }) - normal).toBeCloseTo(25, 0);
    expect(angle({ excess: 25, correction: 21 }) - normal).toBeCloseTo(4, 0);
  });

  it("骨頭は動かず、膝の関節は離れない", () => {
    const specs = femoralTorsion(side, { excess: 25 });
    const at = (id: string) => fracturedPoint(specs, atlas, atlas.landmark(`${id}_${side}`).bone, atlas.landmark(`${id}_${side}`).position);
    const home = (id: string) => atlas.landmark(`${id}_${side}`).position;
    expect(distance(at("femoral_head_center"), home("femoral_head_center"))).toBeLessThan(0.01);
    expect(distance(at("lateral_epicondyle"), at("tibial_plateau_lateral"))).toBeCloseTo(distance(home("lateral_epicondyle"), home("tibial_plateau_lateral")), 3);
  });
});
