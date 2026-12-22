import { describe, expect, it } from "vitest";
import { SCENARIOS, scenarioStages } from "../src/scenarios";
import { blendSoft, spanAt } from "../src/softBlend";

describe("blendSoft", () => {
  it("lesions that appear in any scenario grow from nothing", () => {
    for (const s of SCENARIOS) {
      const stages = scenarioStages(s);
      for (let i = 0; i < stages.length - 1; i++) {
        const [a, b] = [stages[i].soft ?? {}, stages[i + 1].soft ?? {}];
        const { spec, grow } = blendSoft(a, b);
        const at = `${s.id}@${i}`;
        for (const h of b.hernias ?? []) if (!a.hernias?.some((x) => x.joint === h.joint)) expect(grow.get(`hernia-${h.joint}`), at).toEqual([0, 1]);
        for (const f of b.flavum ?? []) if (!a.flavum?.some((x) => x.joint === f.joint)) expect(grow.get(`flavum-${f.joint}`), at).toEqual([0, 1]);
        if (b.opll && !a.opll) expect(grow.get("opll"), at).toEqual([0, 1]);
        if (b.dish && !a.dish) expect(grow.get("dish"), at).toEqual([0, 1]);
        if (b.opll) expect(spec.opll, at).toBeTruthy();
      }
    }
  });

  it("interpolates sizes, cord space and root compression, and marks what is removed", () => {
    const b = blendSoft(
      { flavum: [{ joint: "L3", thickness: 6 }, { joint: "L4", thickness: 6 }], cordCompression: { L3: 0.6 }, roots: [{ root: "L5", compressed: "recess", label: true }], opll: { from: "C3", to: "C5", type: "segmental", thickness: 4 } },
      { flavum: [{ joint: "L3", thickness: 3 }], roots: [{ root: "L5", side: "L" }, { root: "L5", side: "R", compressed: "recess" }], removed: ["L4"], degenerated: ["L4", "L3"] },
    );
    expect(spanAt(b.grow.get("flavum-L3"), 1)).toBe(0.5);
    expect([...b.leaving].sort()).toEqual(["disc-L4", "flavum-L4", "opll"]);
    expect(spanAt(b.cord.get("L3"), 0.5)).toBeCloseTo(0.8);
    expect([...b.press]).toEqual([["L5_L", [1, 0]]]);
    expect(b.spec.roots!.map((r) => !!r.label)).toEqual([true, false]);
    expect([...b.discs]).toEqual([["L3", ["normal", "degenerated"]]]);
  });
});
