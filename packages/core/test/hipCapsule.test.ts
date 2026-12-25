import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { CAPSULE_WINDOW, capsulePoint, DRAIN } from "../src/hipCapsule";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "femur_L")!;
const at = (state: "normal" | "effusion", t: number, angle: number) => fromLocal(f, capsulePoint(state, t, angle));
const ANGLES = Array.from({ length: 24 }, (_, i) => i * 15);

describe("股関節の関節包", () => {
  it("骨に埋まらず、頸部の面に付く", () => {
    for (const angle of ANGLES) {
      expect(distanceToSurface(geometry("femur_L"), at("normal", 1, angle)), `${angle}`).toBeLessThan(4);
      for (const state of ["normal", "effusion"] as const)
        for (const t of [0.2, 0.4, 0.6, 0.8]) for (const b of ["femur_L", "hip_L"]) expect(signedDepth(geometry(b), at(state, t, angle)), `${state} ${b} ${t} ${angle}`).toBeLessThan(0.5);
    }
  }, 30_000);

  it("膿がたまると、前がうしろより大きくふくらむ", () => {
    const swell = (angle: number) => distance(at("effusion", 0.5, angle), at("normal", 0.5, angle));
    expect(swell(90)).toBeGreaterThan(swell(270) + 3);
    expect(swell(270)).toBeGreaterThan(2);
  });

  it("管は窓を通り、骨を貫かない", () => {
    const { t, angle } = CAPSULE_WINDOW;
    const middle = capsulePoint("normal", (t[0] + t[1]) / 2, (angle[0] + angle[1]) / 2);
    expect(Math.min(...DRAIN.map((p) => distance(p, middle)))).toBeLessThan(10);
    for (const p of DRAIN) for (const b of ["femur_L", "hip_L"]) expect(signedDepth(geometry(b), fromLocal(f, p)), `${p} ${b}`).toBeLessThan(-1);
    expect(SCENARIO_BY_ID["septic-hip-arthrotomy"].before).toEqual(SCENARIO_BY_ID["septic-hip-child"].after);
  });
});
