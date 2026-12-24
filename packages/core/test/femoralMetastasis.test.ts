import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { FEMORAL_METASTASIS, fragmentAt, limbAxes, lyticFemur } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("大腿骨の転移 (%s)", (side) => {
  const bone = geometry(`femur_${side}`);
  const frame = limbAxes(atlas, `femur_${side}`)!;
  const spec = lyticFemur(side);
  const { center, size } = FEMORAL_METASTASIS;

  /** 病巣の高さで、外側から内側へ向かって溶けた骨の厚さと、骨全体の太さ (mm) */
  const across = (u: number) => {
    let [lost, whole] = [0, 0];
    for (let l = -30; l < 30; l += 0.25) {
      const p = fromLocal(frame, [l, u, center[2]] as Local);
      if (!insideMesh(bone, p)) continue;
      whole += 0.25;
      if (fragmentAt(spec, frame, p) === 0) lost += 0.25;
    }
    return lost / whole;
  };

  it("溶けるのは病巣の高さの、骨の太さの 1/3 ほど", () => {
    expect(across(center[1])).toBeGreaterThan(0.25);
    expect(across(center[1])).toBeLessThan(0.45);
    expect(across(center[1] - 35)).toBe(0);
    expect(across(center[1] + 35)).toBe(0);
  });

  it("腫瘍は欠けた所を埋め、骨の外へ少しはみ出す", () => {
    const at = (l: number) => insideMesh(bone, fromLocal(frame, [l, center[1], center[2]]));
    expect(at(center[0] - size[0] + 1)).toBe(true);
    expect(at(center[0] + size[0] - 0.5)).toBe(false);
  });
});
