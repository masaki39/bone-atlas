import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { nervePath, nerveSize, PINCH, piriformisPath, RETRACTION, SCIATIC_NERVE } from "../src/piriformis";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "hip_L")!;
const at = (p: Local) => fromLocal(f, p);
const mid = (a: Local, b: Local) => a.map((x, i) => (x + b[i]) / 2) as Local;

describe("梨状筋と坐骨神経", () => {
  it("筋は仙骨の前から大転子の先へ、骨に埋まらずに通る", () => {
    const path = piriformisPath("normal");
    expect(distanceToSurface(geometry("sacrum"), at(path[0].p))).toBeLessThan(10);
    expect(distanceToSurface(geometry("femur_L"), at(path[path.length - 1].p))).toBeLessThan(5);
    for (const state of ["normal", "tight", "released"] as const) {
      const q = piriformisPath(state);
      for (let i = 0; i < q.length - 1; i++)
        for (const [p, h] of [[q[i].p, q[i].h], [mid(q[i].p, q[i + 1].p), (q[i].h + q[i + 1].h) / 2]] as [Local, number][])
          for (const b of ["sacrum", "hip_L", ...(i < q.length - 3 ? ["femur_L"] : [])]) expect(signedDepth(geometry(b), at(p)), `${state} ${b} ${i}`).toBeLessThan(-Math.min(h, 3) + 0.5);
    }
  });

  it("神経は骨に当たらず、筋の前を通って下の縁から出る", () => {
    for (const state of ["normal", "tight"] as const) {
      const n = nervePath(state);
      for (let i = 1; i < n.length - 1; i++) for (const p of [n[i], mid(n[i], n[i + 1])]) for (const b of ["sacrum", "hip_L", "femur_L"]) expect(signedDepth(geometry(b), at(p)), `${b} ${i}`).toBeLessThan(-2);
    }
    const muscle = piriformisPath("normal")[2];
    expect(SCIATIC_NERVE[PINCH][2]).toBeGreaterThan(muscle.p[2] + muscle.h);
    expect(SCIATIC_NERVE[4][1]).toBeLessThan(muscle.p[1] - muscle.w);
  });

  it("硬い筋は神経に届いて平たくし、腱を切ると離れる", () => {
    const [muscle, soft] = [piriformisPath("tight")[2], piriformisPath("normal")[2]];
    const back = nervePath("tight")[PINCH][2] - nerveSize("tight", PINCH)[1];
    expect(muscle.p[2] + muscle.h).toBeGreaterThan(soft.p[2] + soft.h + 1.5);
    expect(back - (muscle.p[2] + muscle.h)).toBeLessThan(4);
    expect(nerveSize("tight", PINCH)[1]).toBeLessThan(nerveSize("normal", PINCH)[1]);
    expect(distance(piriformisPath("released")[6].p, piriformisPath("normal")[6].p)).toBeGreaterThan(RETRACTION - 3);
    expect(SCENARIO_BY_ID["piriformis-release"].before).toEqual(SCENARIO_BY_ID["piriformis-syndrome"].after);
  });
});
