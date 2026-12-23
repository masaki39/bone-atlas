import { describe, expect, it } from "vitest";
import { DFR_LEVEL, distalFemoralResection, fragmentAt, fractureAxes } from "../src/fracture";
import { fromLocal } from "../src/anatomy";
import { atlas } from "./helpers";

describe("distal femoral resection", () => {
  it("removes the bone below the cut and keeps the shaft on both sides", () => {
    for (const s of ["L", "R"] as const) {
      const [femur, ...leg] = distalFemoralResection(s);
      const f = fractureAxes(atlas, femur)!;
      const removed = (u: number) => femur.fragments[fragmentAt(femur, f, fromLocal(f, [0, u, 0]))].removed ?? false;
      expect(removed(DFR_LEVEL + 5)).toBe(false);
      expect(removed(DFR_LEVEL - 5)).toBe(true);
      expect(removed(-372)).toBe(true); // 腫瘍の高さ
      expect(leg.some((x) => x.bone === `tibia_${s}` && x.fragments.some((y) => y.removed))).toBe(true);
    }
  });
});
