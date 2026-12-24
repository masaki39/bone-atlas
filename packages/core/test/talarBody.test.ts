import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fragmentAt, TALAR_BODY_SCREWS, talarBodyFracture } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("距骨体部骨折 (%s)", (side) => {
  const [talus] = talarBodyFracture(side);
  const f = fractureAxes(atlas, talus)!;
  const m = geometry(`talus_${side}`);
  it("滑車を前後に分け、頸部と骨頭は前の骨片に残る", () => {
    expect(fragmentAt(talus, f, fromLocal(f, [-12, 14, 2]))).toBe(0);
    for (const p of [[-12, 14, 20], [-34, 6, 38]] as Local[]) expect(fragmentAt(talus, f, fromLocal(f, p))).toBe(1);
  });
  it("スクリューは骨の中を通り、骨折をまたぐ", () => {
    for (const [a, b] of Object.values(TALAR_BODY_SCREWS)) {
      const at = (t: number) => fromLocal(f, a.map((v, i) => v + (b[i] - v) * t) as Local);
      for (const t of [0.15, 0.3, 0.5, 0.7, 0.85, 1]) expect(insideMesh(m, at(t)), String(t)).toBe(true);
      expect([at(0.1), at(1)].map((p) => fragmentAt(talus, f, p))).toEqual([1, 0]);
    }
  });
  it("内果の骨切りは、頼んだときだけ入る", () => {
    expect(talarBodyFracture(side)).toHaveLength(1);
    expect(talarBodyFracture(side, { malleolus: 0 })[1].bone).toBe(`tibia_${side}`);
  });
});
