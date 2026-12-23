import { describe, expect, it } from "vitest";
import { SCENARIOS } from "../src/scenarios";
import { atlas } from "./helpers";

describe("discoid lateral meniscus", () => {
  const find = (id: string) => SCENARIOS.find((s) => s.id === id)!;

  it.each(["L", "R"])("円板は脛骨の外側をおおい、残す 8 mm の縁より大きい (%s)", (s) => {
    const center = atlas.landmark(`knee_center_${s}`).position;
    const out = s === "L" ? 1 : -1;
    const heights: number[] = [];
    for (let i = 1; i <= 24; i++) {
      const l = atlas.landmark(`discoid_meniscus${i}_${s}`);
      const { cx, cz, b6 } = l.meta!;
      expect(l.bone).toBe(`tibia_${s}`);
      // 膝の中央より外側にある
      expect((l.position[0] - center[0]) * out).toBeGreaterThan(5);
      expect(Math.hypot(cx, cz)).toBeGreaterThan(10);
      heights.push(l.position[1] + b6);
    }
    // どの縁から測っても、中心の骨の高さは同じ
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(0.05);
  });

  it("形成術は円板から始まり、切り取ってから縫う", () => {
    const op = find("discoid-meniscus-saucerization");
    expect(op.before.jointLigaments).toEqual(find("discoid-meniscus").after.jointLigaments);
    expect(op.steps!.map((x) => x.jointLigaments![0])).toMatchObject([{ swollen: true, torn: true }, { swollen: true, released: true }]);
    expect(op.steps![1].implants).toEqual([]);
    expect(op.after.implants!.map((i) => i.kind)).toEqual(["discoidSutures"]);
  });
});
