import { describe, expect, it } from "vitest";
import { fracturedPoint, subtalarDislocation } from "../src/fracture";
import type { Side } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("距骨下関節の脱臼 (%s)", (side) => {
  const heel = atlas.landmark(`calcaneal_tuberosity_${side}`).position;
  const toe = atlas.landmark(`metatarsal1_head_${side}`).position;
  const out = side === "L" ? 1 : -1; // 外側の向き (+X = 患者の左)
  const move = (medial: number, bone: string, p: typeof heel) => (fracturedPoint(subtalarDislocation(side, { medial }), atlas, `${bone}_${side}`, p)[0] - p[0]) * out;

  it("内側脱臼では踵も足先も内側へ、外側脱臼では外側へ動く", () => {
    for (const [bone, p] of [["calcaneus", heel], ["metatarsal1", toe]] as const) {
      expect(move(1, bone, p)).toBeLessThan(-10);
      expect(move(-1, bone, p)).toBeGreaterThan(10);
    }
  });

  it("距骨は動かず、程度 0 では足も元の位置にある", () => {
    expect(subtalarDislocation(side, { medial: 1 }).some((x) => x.bone.startsWith("talus"))).toBe(false);
    expect(distance(fracturedPoint(subtalarDislocation(side), atlas, `calcaneus_${side}`, heel), heel)).toBeLessThan(0.001);
  });
});
