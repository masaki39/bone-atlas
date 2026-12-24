import { describe, expect, it } from "vitest";
import { DRILLED, OLD_FEMORAL, WIDENED, widenedRadius } from "../src/aclRevision";
import { fromLocal, type Local, toLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "femur_R")!;
const femur = geometry("femur_R");
const lm = (id: string) => toLocal(f, atlas.landmark(id).position);
const gap = (a: Local, b: Local) => Math.hypot(...a.map((x, i) => x - b[i]));

describe("前十字靱帯の再再建", () => {
  it("古い大腿骨の骨孔は、顆間窩の面から外側の皮質まで骨の中を通る", () => {
    const { inner, exit } = OLD_FEMORAL;
    for (const p of [inner, exit]) expect(distanceToSurface(femur, fromLocal(f, p))).toBeLessThan(2);
    for (let t = 0.1; t < 0.95; t += 0.1) expect(signedDepth(femur, fromLocal(f, inner.map((x, i) => x + (exit[i] - x) * t) as Local)), `${t}`).toBeGreaterThan(0);
  });

  it("もとの付着部より前で高く、移植腱が立つ。広がると新しい骨孔と一部重なる", () => {
    const [right, tibia, old] = [lm("acl_femur_R"), lm("acl_tibia_R"), OLD_FEMORAL.inner];
    expect(old[1] - right[1]).toBeGreaterThan(4);
    expect(old[2] - right[2]).toBeGreaterThan(6);
    const steep = (p: Local) => Math.atan2(p[1] - tibia[1], Math.hypot(p[0] - tibia[0], p[2] - tibia[2]));
    expect(steep(old) - steep(right)).toBeGreaterThan(0.25);
    expect(gap(old, right)).toBeGreaterThan(9);
    expect(gap(old, right)).toBeLessThan(DRILLED + WIDENED.femur + 1.5);
  });

  it("骨孔は掘った太さより広がる", () => {
    for (const bone of ["femur", "tibia"] as const) {
      const r = Array.from({ length: 21 }, (_, i) => widenedRadius(bone, i / 20));
      expect(Math.max(...r)).toBeCloseTo(WIDENED[bone], 1);
      expect(Math.min(...r)).toBeGreaterThanOrEqual(DRILLED - 1e-9);
    }
  });

  it("手術は再断裂の状態から始まる", () => {
    expect(SCENARIO_BY_ID["acl-revision-two-stage"].before).toEqual(SCENARIO_BY_ID["acl-graft-failure"].after);
  });
});
