import { describe, expect, it } from "vitest";
import { atlas } from "./helpers";
import { badoFracture, gartlandFracture, moveFragment, vancouverFracture } from "../src/fracture";
import type { FractureSpec } from "../src/scene";
import { meyerdingGrade, slipPercent } from "../src/measures";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";

/** 局所座標のまま計算する */
const AXES = { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] } as const as unknown as Parameters<typeof moveFragment>[1];

describe("型を並べる分類", () => {
  it("Meyerding 分類の各段階は、測ったすべり率がその度の範囲に入る", () => {
    const grades = scenarioStages(SCENARIO_BY_ID["meyerding-classification"]).slice(1).map((s) => meyerdingGrade(slipPercent(posedLookup(atlas, s.pose!), "L5"), "en"));
    expect(grades).toEqual(["Grade I", "Grade II", "Grade III", "Grade IV", "Grade V (spondyloptosis)"]);
  });
  const radialHead: [number, number, number] = [15, 215, 0];
  const move = (f: FractureSpec[], bone: string) => moveFragment(f.find((x) => x.bone === bone)!.fragments[0], AXES, radialHead);
  it("Bado 分類の橈骨頭は、I・IV 型で前、II 型で後ろ、III 型で外側へ動く", () => {
    const d = ([1, 2, 3, 4] as const).map((t) => move(badoFracture("L", t), "radius_L").map((x, i) => x - radialHead[i]));
    expect(d[0][2]).toBeGreaterThan(10);
    expect(d[1][2]).toBeLessThan(-10);
    expect(d[2][0]).toBeGreaterThan(10);
    expect(Math.abs(d[2][2])).toBeLessThan(5);
    expect(d[3][2]).toBeGreaterThan(10);
  });
  it("Gartland II 型は、うしろの皮質のふちがほとんど動かない", () => {
    const at = (t: 1 | 2 | 3 | 4) => { const p: [number, number, number] = [0, 34, -10]; const q = moveFragment(gartlandFracture("L", t)[0].fragments[1], AXES, p); return Math.hypot(...q.map((x, i) => x - p[i])); };
    expect(at(2)).toBeLessThan(1);
    expect(at(3)).toBeLessThan(5);
    expect(at(4)).toBeGreaterThan(10);
  });
  it("Crowe 分類の各段階は、骨頭の上へのずれがその型の範囲に入る", () => {
    const up = scenarioStages(SCENARIO_BY_ID["crowe-classification"]).map((s) => {
      const f = s.fractures!.find((x) => x.bone === "femur_L")!.fragments[0];
      return (100 * f.shift![1]) / (2 * Number(atlas.landmark("femoral_head_center_L").meta!.radius));
    });
    [[0, 0], [1, 49], [51, 74], [76, 99], [101, 200]].forEach(([lo, hi], i) => {
      expect(up[i]).toBeGreaterThanOrEqual(lo);
      expect(up[i]).toBeLessThanOrEqual(hi);
    });
  });
  it("Vancouver 分類では、ゆるんでいないステムの付く近位の骨片が動かない", () => {
    for (const t of ["AG", "AL", "B1", "C"] as const) expect(vancouverFracture("L", t).fragments.at(-1)).toEqual({ planes: [] });
  });
});
