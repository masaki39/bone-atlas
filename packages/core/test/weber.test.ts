import { describe, expect, it } from "vitest";
import { toLocal, type Local } from "../src/anatomy";
import { limbAxes, weberFracture, WEBER_TINT, type WeberType } from "../src/fracture";
import { atlas, geometry } from "./helpers";

const f = limbAxes(atlas, "fibula_L")!;
/** 折れた線の、腓骨の表面での高さ (上端と下端) */
const level = (type: WeberType) => {
  const { n, k } = weberFracture("L", type).find((x) => x.bone === "fibula_L")!.fragments[0].planes[0];
  const g = geometry("fibula_L").positions;
  const us: number[] = [];
  for (let i = 0; i < g.length; i += 3) {
    const q = toLocal(f, [g[i], g[i + 1], g[i + 2]]);
    if (Math.abs(n[0] * q[0] + n[1] * q[1] + n[2] * q[2] - k) < 1.5) us.push(q[1]);
  }
  return [Math.min(...us), Math.max(...us)];
};
const local = (id: string): Local => toLocal(f, atlas.landmark(id).position);

describe("Weber classification", () => {
  // 前下脛腓靱帯の腓骨側の付着部
  const [low, high] = [local("aitfl_lower8_L")[1], local("aitfl_upper8_L")[1]];

  it("A is below the ligament of the syndesmosis, B at its level, C above", () => {
    expect(level("A")[1]).toBeLessThan(low);
    expect(level("B")[0]).toBeLessThan(high);
    expect(level("B")[1]).toBeGreaterThan(high);
    expect(level("C")[0]).toBeGreaterThan(high + 20);
  });

  it("only the unstable types break the medial malleolus and carry the talus laterally", () => {
    for (const [type, unstable] of [["A", false], ["B", false], ["bimalleolar", true], ["C", true]] as const) {
      const spec = weberFracture("L", type);
      expect(spec.some((x) => x.bone === "tibia_L"), type).toBe(unstable);
      const talus = spec.find((x) => x.bone === "talus_L")?.fragments[0].shift?.[0] ?? 0;
      expect(talus > 4, type).toBe(unstable);
      expect(spec.find((x) => x.bone === "fibula_L")!.fragments[1].tint).toBe(WEBER_TINT);
    }
  });
});
