import { describe, expect, it } from "vitest";
import { inside } from "../src/crossSection";
import { healingSection } from "../src/fractureHealing";

const CENTER: [number, number] = [102.4, -185];
const covers = (shapes: [number, number][][]) => shapes.some((p) => inside(CENTER, p));
const width = (shapes: [number, number][][]) => { const x = shapes.flat().map((p) => p[0]); return Math.max(...x) - Math.min(...x); };

describe("healingSection", () => {
  it("髄腔は血腫・仮骨で埋まり、作り直しのあとに戻る", () => {
    expect(covers(healingSection("intact").marrow)).toBe(true);
    for (const [stage, layer] of [["hematoma", "hematoma"], ["soft", "cartilage"], ["hard", "woven"]] as const) {
      const s = healingSection(stage);
      expect(covers(s.marrow), stage).toBe(false);
      expect(covers(s[layer]), stage).toBe(true);
    }
    expect(covers(healingSection("remodeled").marrow)).toBe(true);
  });
  it("仮骨は骨より太く、直接治癒では仮骨ができない", () => {
    expect(width(healingSection("hard").woven)).toBeGreaterThan(40);
    for (const stage of ["plated", "cones", "united"] as const) {
      const s = healingSection(stage);
      expect(s.woven.length + s.cartilage.length + s.hematoma.length).toBe(0);
      expect(s.plate.length).toBeGreaterThan(6);
    }
    expect(healingSection("cones").cones).toHaveLength(8);
  });
});
