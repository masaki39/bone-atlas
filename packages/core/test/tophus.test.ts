import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { goutErosion, tophusLobes, tophusRadius } from "../src/tophus";
import { atlas, geometry, signedDepth } from "./helpers";

describe("母趾の痛風結節", () => {
  it("面までの距離は、球が 1 つならその半径になり、どの向きにも途切れない", () => {
    expect(tophusRadius([0, 0, 0], [[0, 0, 0, 5]], [1, 0, 0])).toBeCloseTo(5);
    for (const state of ["full", "residual"] as const) for (const { center, lobes } of tophusLobes(state))
      for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as [number, number, number][]) expect(tophusRadius(center, lobes, d)).toBeGreaterThan(1.5);
  });

  it("右足でも左足でも、結節の中心は骨の外の内側にある。削れは骨頭と基節骨の両方", () => {
    for (const side of ["L", "R"] as const) {
      const f = limbAxes(atlas, `mtp1_${side}`)!;
      const c = fromLocal(f, tophusLobes("full")[0].center);
      for (const b of ["metatarsal1", "toe1"]) expect(signedDepth(geometry(`${b}_${side}`), c), `${b}_${side}`).toBeLessThan(0);
      // 内側は体の正中の側
      expect(Math.abs(c[0])).toBeLessThan(Math.abs(atlas.landmark(`metatarsal1_head_${side}`).position[0]));
    }
    expect(goutErosion("R", 1).map((x) => x.bone)).toEqual(["metatarsal1_R", "toe1_R"]);
  });

  it("摘出は疾患の状態から始まり、骨の削れは残る", () => {
    const [d, s] = [SCENARIO_BY_ID["tophaceous-gout-hallux"], SCENARIO_BY_ID["tophus-excision-hallux"]];
    expect(s.before).toEqual(d.after);
    expect(s.after.fractures).toEqual(d.after.fractures);
    expect(s.after.jointLigaments).toBeUndefined();
  });
});
