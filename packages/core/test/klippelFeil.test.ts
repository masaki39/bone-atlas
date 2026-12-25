import { describe, expect, it } from "vitest";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";

const NEXT: Record<string, string> = { C2: "C3", C3: "C4", C4: "C5", C5: "C6", C6: "C7" };

describe("クリッペル・ファイル症候群", () => {
  it("型ごとに、つながる椎間の並びが定義に合う", () => {
    const [normal, one, two, three] = scenarioStages(SCENARIO_BY_ID["klippel-feil-classification"]).map((s) => s.soft?.ankylosed ?? []);
    const adjacent = (j: string[]) => j.slice(1).map((x, i) => NEXT[j[i]] === x);
    expect(normal).toHaveLength(0);
    expect(one).toHaveLength(1);
    expect(two.length).toBeGreaterThan(1);
    expect(adjacent(two)).not.toContain(true);
    expect(three.length).toBeGreaterThan(1);
    expect(adjacent(three)).not.toContain(false);
  });

  it("色の付いた椎骨は、つながった椎間の上下と同じ", () => {
    for (const id of ["klippel-feil-classification", "klippel-feil-adjacent-segment", "klippel-feil-acdf"])
      for (const s of scenarioStages(SCENARIO_BY_ID[id])) expect(Object.keys(s.tint ?? {}).sort()).toEqual([...new Set((s.soft?.ankylosed ?? []).flatMap((j) => [j, NEXT[j]]))].sort());
  });

  it("傷む椎間は癒合に接し、手術の間も先天性の癒合は変わらない", () => {
    const { before, after } = SCENARIO_BY_ID["klippel-feil-acdf"];
    expect(before).toEqual(SCENARIO_BY_ID["klippel-feil-adjacent-segment"].after);
    const fused = before.soft!.ankylosed!;
    for (const j of before.soft!.degenerated!) {
      expect(fused).not.toContain(j);
      expect(fused).toContain(NEXT[j]);
    }
    for (const s of scenarioStages(SCENARIO_BY_ID["klippel-feil-acdf"])) expect(s.soft?.ankylosed).toEqual(fused);
    expect(after.soft?.hernias).toBeUndefined();
  });
});
