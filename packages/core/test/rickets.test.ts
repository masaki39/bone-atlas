import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { DISTAL_FEMORAL_PHYSIS, LATERAL_GROWTH_SCREWS, PROXIMAL_TIBIAL_PHYSIS, bendPoint, fractureAxes, lerpFractures, limbAxes, ricketsLeg } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const at = (id: string, bow: number): Vec3 => {
  const l = atlas.landmark(id);
  const spec = ricketsLeg("L", { bow }).find((x) => x.bone === l.bone)!;
  return bendPoint(spec, fractureAxes(atlas, spec)!, l.position);
};
const gap = (a: string, b: string, bow: number) => Math.hypot(...at(a, bow).map((x, i) => x - at(b, bow)[i]));

describe("くる病の下肢変形", () => {
  it("骨頭は動かず、足首が内側へ寄る", () => {
    at("femoral_head_center_L", 1).forEach((x, i) => expect(x).toBeCloseTo(atlas.landmark("femoral_head_center_L").position[i], 3));
    expect(at("ankle_center_L", 1)[0]).toBeLessThan(at("ankle_center_L", 0)[0] - 60);
  });
  it("膝の上下と脛骨・腓骨は離れない", () => {
    for (const [a, b] of [["lateral_epicondyle_L", "tibial_plateau_lateral_L"], ["medial_epicondyle_L", "tibial_plateau_medial_L"], ["lateral_malleolus_L", "medial_malleolus_L"]]) {
      expect(Math.abs(gap(a, b, 1) - gap(a, b, 0)), `${a} ${b}`).toBeLessThan(3);
    }
  });
  it("2 つ目の曲がりも、動きの途中を補間する", () => {
    const mid = lerpFractures(ricketsLeg("L"), ricketsLeg("L", { bow: 1 }), 0.5).find((x) => x.bone === "tibia_L")!;
    const end = ricketsLeg("L", { bow: 1 }).find((x) => x.bone === "tibia_L")!;
    expect(mid.bow!.angle).toBeCloseTo(end.bow!.angle / 2, 5);
  });
  it("外側のスクリューは骨に入り、成長軟骨をまたぐ", () => {
    const f = limbAxes(atlas, "tibia_L")!;
    for (const [bone, level] of [["femur", DISTAL_FEMORAL_PHYSIS.level], ["tibia", PROXIMAL_TIBIAL_PHYSIS.level]] as const) {
      const screws = LATERAL_GROWTH_SCREWS[bone];
      for (const [entry, tip] of screws) {
        expect(Math.abs(signedDepth(geometry(`${bone}_L`), fromLocal(f, entry)))).toBeLessThan(3);
        expect(signedDepth(geometry(`${bone}_L`), fromLocal(f, tip))).toBeGreaterThan(5);
        expect(signedDepth(geometry("fibula_L"), fromLocal(f, entry))).toBeLessThan(-3);
      }
      const us = screws.map(([e]) => e[1]).sort((a, b) => a - b);
      expect(us[0]).toBeLessThan(level - 4);
      expect(us[1]).toBeGreaterThan(level + 2);
    }
  });
});
