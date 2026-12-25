import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { OLECRANON_BURSA, olecranonBursaPoint } from "../src/olecranonBursa";
import { atlas, geometry, signedDepth } from "./helpers";

describe("肘頭の滑液包", () => {
  it("中心は左右とも尺骨の外、肘頭のうしろにあり、骨に接している", () => {
    for (const side of ["L", "R"] as const) for (const state of ["normal", "swollen"] as const) {
      const f = limbAxes(atlas, `elbow_${side}`)!;
      const ulna = geometry(`ulna_${side}`);
      expect(signedDepth(ulna, fromLocal(f, OLECRANON_BURSA[state].center)), `${side} ${state}`).toBeLessThan(0);
      expect(signedDepth(ulna, fromLocal(f, olecranonBursaPoint(state, [0, 0, 1]))), `${side} ${state}`).toBeGreaterThan(-2.5);
      expect(signedDepth(ulna, fromLocal(f, olecranonBursaPoint(state, [0, 0, -1])))).toBeLessThan(-1);
    }
  });
  it("ふくらんだ袋は、下のほうがうしろへ出る", () => {
    const back = (y: number) => olecranonBursaPoint("swollen", [0, y, -Math.sqrt(1 - y * y)])[2];
    expect(back(-0.4)).toBeLessThan(back(0.4));
  });
});
