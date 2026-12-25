import { describe, expect, it } from "vitest";
import { scenarioRecord } from "../src/record";
import { SCENARIO_BY_ID, SCENARIOS } from "../src/scenarios";

const records = SCENARIOS.map(scenarioRecord);

describe("症例を JSON で渡すデータ", () => {
  it("JSON にしても何も落ちず、英日の数がそろう", () => {
    for (const r of records) {
      expect(JSON.parse(JSON.stringify(r)), r.id).toEqual(r);
      for (const x of [r.points, r.estimates]) expect(x.en.length, r.id).toBe(x.ja.length);
      for (const x of [r.name, r.summary, r.category.name, r.region.name, ...r.stages.map((s) => s.label)]) for (const text of [x.en, x.ja]) expect(text, r.id).toBeTruthy();
    }
  });

  it("段階は before から after まで、途中は 0 と 100 の間で増える", () => {
    for (const r of records) {
      expect(r.stages.length, r.id).toBe((SCENARIO_BY_ID[r.id].steps?.length ?? 0) + 2);
      const at = r.stages.map((s) => (s.phase === "before" ? 0 : s.phase === "after" ? 100 : Number(s.phase)));
      expect(at[0]).toBe(0);
      expect(at.at(-1)).toBe(100);
      at.slice(1).forEach((x, i) => expect(x, r.id).toBeGreaterThan(at[i]));
    }
  });

  it("関連の ID はすべてある症例を指す", () => {
    for (const r of records) for (const id of r.related) expect(SCENARIO_BY_ID[id], `${r.id} → ${id}`).toBeDefined();
  });
});
