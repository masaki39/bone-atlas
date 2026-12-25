import { describe, expect, it } from "vitest";
import { fromLocal, type Local, toLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { BURSOSCOPY, prepatellarBursaPoint, prepatellarShape } from "../src/prepatellarBursa";
import { atlas, geometry, signedDepth } from "./helpers";

describe("膝蓋骨の前の滑液包", () => {
  it("左右とも膝蓋骨の外で、骨の前の面に接している", () => {
    for (const side of ["L", "R"] as const) for (const state of ["normal", "swollen"] as const) {
      const f = limbAxes(atlas, `tibia_${side}`)!;
      const c = toLocal(f, atlas.landmark(`patella_center_${side}`).position as Local);
      const depth = (p: Local) => signedDepth(geometry(`patella_${side}`), fromLocal(f, [c[0] + p[0], c[1] + p[1], c[2] + p[2]]));
      expect(depth(prepatellarShape(state).center), `${side} ${state}`).toBeLessThan(0);
      const back = depth(prepatellarBursaPoint(state, [0, 0, -1]));
      expect(back, `${side} ${state}`).toBeGreaterThan(-3);
      expect(back, `${side} ${state}`).toBeLessThan(2.5);
    }
  });

  it("half では近位の半分がない", () => {
    expect(prepatellarBursaPoint("half", [0, 1, 0])[1]).toBeLessThan(0);
    expect(prepatellarBursaPoint("half", [0, -1, 0])).toEqual(prepatellarBursaPoint("swollen", [0, -1, 0]));
  });

  it("内視鏡は内側の遠位から、シェーバーは外側の近位から入る", () => {
    const { scope, shaver } = BURSOSCOPY;
    expect(scope.end[0]).toBeLessThan(scope.tip[0]);
    expect(scope.end[1]).toBeLessThan(scope.tip[1]);
    expect(shaver.end[0]).toBeGreaterThan(shaver.tip[0]);
    expect(shaver.end[1]).toBeGreaterThan(shaver.tip[1]);
  });
});
