import { describe, expect, it } from "vitest";
import { blountTibia, fracturedPoint } from "../src/fracture";
import type { Side, Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("ブラント病 (%s)", (side) => {
  const out = side === "L" ? 1 : -1; // 外側の向き (+X = 患者の左)
  const ankle = atlas.landmark(`ankle_center_${side}`).position;
  const at = (m: Parameters<typeof blountTibia>[1], bone = "tibia", p: Vec3 = ankle) => fracturedPoint(blountTibia(side, m), atlas, `${bone}_${side}`, p);
  const lateral = (m: Parameters<typeof blountTibia>[1]) => (at(m)[0] - ankle[0]) * out;

  it("程度 0 では動かず、変形では足首が内側へ寄る", () => {
    expect(distance(at({}), ankle)).toBeLessThan(0.001);
    expect(lateral({ amount: 1 })).toBeLessThan(-60);
  });

  it("くさびを抜いただけでは動かず、閉じると元より少し外反になる", () => {
    const cut = { amount: 1, wedge: 26, external: 14 };
    expect(distance(at({ ...cut, stage: "open" }), at({ amount: 1 }))).toBeLessThan(0.001);
    const closed = lateral({ ...cut, stage: "closed" });
    expect(closed).toBeGreaterThan(0);
    expect(closed).toBeLessThan(60);
  });

  it("足の骨は脛骨の遠位といっしょに動く", () => {
    const m = { amount: 1, wedge: 26, external: 14, stage: "closed" as const };
    expect(distance(at(m, "talus"), at(m))).toBeLessThan(0.001);
  });
});
