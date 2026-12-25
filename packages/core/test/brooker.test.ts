import { describe, expect, it } from "vitest";
import { boneGap, heterotopicBone } from "../src/brooker";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { atlas, geometry, signedDepth } from "./helpers";

describe("Brooker 分類", () => {
  it("2 度はすき間が 1 cm 以上、3 度は 1 cm 未満", () => {
    expect(boneGap(heterotopicBone(2))).toBeGreaterThan(12);
    expect(boneGap(heterotopicBone(3))).toBeLessThan(8);
    expect(boneGap(heterotopicBone(3))).toBeGreaterThan(2);
  });
  it("付け根は骨盤と大腿骨に埋まり、1 度の骨は離れている", () => {
    const f = limbAxes(atlas, "hip_L")!;
    const [pelvic, femoral] = heterotopicBone(3);
    expect(signedDepth(geometry("hip_L"), fromLocal(f, pelvic.path[0]))).toBeGreaterThan(-4);
    expect(signedDepth(geometry("femur_L"), fromLocal(f, femoral.path.at(-1)!))).toBeGreaterThan(-4);
    for (const { path, radii } of heterotopicBone(1)) for (const b of ["hip_L", "femur_L"]) {
      expect(signedDepth(geometry(b), fromLocal(f, path[1])), b).toBeLessThan(-radii[1]);
    }
  });
});
