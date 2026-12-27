import { describe, expect, it } from "vitest";
import { caseLegend } from "../src/legend";
import { TINTED_FRACTURES } from "../src/fragments";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";

describe("tinted fracture fragments", () => {
  for (const [id, { parts }] of TINTED_FRACTURES)
    it(`${id}: every listed fragment is drawn in its colour and named in the legend`, () => {
      const s = SCENARIO_BY_ID[id];
      expect(s).toBeDefined();
      const tinted = scenarioStages(s).flatMap((x) => x.fractures ?? []);
      for (const [bone, index] of parts) expect(tinted.some((f) => f.bone === bone && f.fragments[index]?.tint)).toBe(true);
      const colors = new Set(tinted.flatMap((f) => f.fragments.map((x) => x.tint)).filter(Boolean));
      const named = new Set(caseLegend(s).flatMap((x) => x.colors));
      for (const c of colors) expect(named.has(c!)).toBe(true);
    });
});
