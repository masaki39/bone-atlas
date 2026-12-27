import { expect, it } from "vitest";
import { SCENARIO_BY_ID, SCENARIOS } from "../src/scenarios";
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
