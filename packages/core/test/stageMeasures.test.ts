import { expect, it } from "vitest";
import { RESTING_SLIP } from "../src/estimates";
import { SLIP_NOISE, slipPercent } from "../src/measures";
import { SCENARIO_BY_ID, SCENARIOS } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { stageMeasures } from "../src/three/stageMeasures";
import { atlas } from "./helpers";

it("計測値は段階の数だけあり、すべて数になる", () => {
  for (const s of SCENARIOS) {
    const v = stageMeasures(atlas, s);
    expect(Object.keys(v), s.id).toEqual(s.measures.map((m) => m.id));
    for (const [id, x] of Object.entries(v)) {
      expect(x, `${s.id} ${id}`).toHaveLength((s.steps?.length ?? 0) + 2);
      for (const n of x) expect(Number.isFinite(n), `${s.id} ${id}`).toBe(true);
    }
  }
});

it("骨を分けて動かす骨折でも、画面と同じ値になる (環椎の外側塊のはみ出し)", () => {
  expect(stageMeasures(atlas, SCENARIO_BY_ID["jefferson-fracture"]).LMO).toEqual([4, 9]);
});

it("すべりのない状態のすべり率が 0 から離れる高位には、断りが付く", () => {
  const rest = posedLookup(atlas, {});
  const levels = new Set(SCENARIOS.flatMap((s) => s.measures.filter((m) => m.id.startsWith("slip-")).map((m) => m.id.slice(5))));
  for (const v of levels) {
    const slip = slipPercent(rest, v);
    if (Math.abs(slip) < SLIP_NOISE) expect(RESTING_SLIP[v], v).toBeUndefined();
    else expect(Math.round(slip), v).toBe(RESTING_SLIP[v]);
  }
  expect(SCENARIO_BY_ID["isthmic-spondylolisthesis"].text.ja.assumptions!.join()).toContain("L5/S1: −22%");
});
