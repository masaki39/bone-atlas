import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fracturedPoint, limbAxes } from "../src/fracture";
import { bowedFemur, OI_CUTS, TELESCOPIC_ROD } from "../src/osteogenesis";
import { atlas, geometry, signedDepth } from "./helpers";

describe("骨形成不全症の大腿骨", () => {
  const f = limbAxes(atlas, "femur_L")!;
  it("ロッドは、先を除いて大腿骨の中を通る", () => {
    for (const p of TELESCOPIC_ROD.path.slice(1)) expect(signedDepth(geometry("femur_L"), fromLocal(f, p)), `${p}`).toBeGreaterThan(TELESCOPIC_ROD.sleeve.radius);
  });
  it("骨頭は動かず、骨幹の中ほどが外へ出る", () => {
    const moved = (id: string, bone = "femur_L") => {
      const p = atlas.landmark(id).position;
      const q = fracturedPoint(bowedFemur("L", { bow: 1 }), atlas, bone, p);
      return q.map((v, i) => v - p[i]);
    };
    expect(Math.hypot(...moved("femoral_head_center_L"))).toBeLessThan(0.5);
    const mid = fromLocal(f, [0, -170, 0]);
    expect(fracturedPoint(bowedFemur("L", { bow: 1 }), atlas, "femur_L", mid)[0] - mid[0]).toBeGreaterThan(30);
  });
  it("曲がりがなく切らなければ、もとの形のまま", () => {
    const p = atlas.landmark("lateral_epicondyle_L").position;
    fracturedPoint(bowedFemur("L"), atlas, "femur_L", p).forEach((v, i) => expect(v).toBeCloseTo(p[i], 6));
  });
  it("骨切りの線は外筒の範囲にある", () => {
    for (const u of OI_CUTS.at) expect(u).toBeGreaterThan(TELESCOPIC_ROD.sleeve.to);
  });
});
