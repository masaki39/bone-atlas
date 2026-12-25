import { describe, expect, it } from "vitest";
import { fromLocal, type Local, toLocal } from "../src/anatomy";
import { bendPoint, fracturedPoint, limbAxes, moveFragment } from "../src/fracture";
import { ABSENT, centralizationWire, clubHandMotion, type ClubHandStage, HAND_ANGLE, radialClubHand, REMAINING_ANGLE, ULNAR_AXIS, ULNAR_SHAPE } from "../src/radialClubHand";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { add, distance, dot, normalize, scale, sub } from "../src/vec";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "elbow_L")!;
const shaped = (p: Local) => bendPoint({ bone: "ulna_L", fragments: [], ...ULNAR_SHAPE }, f, fromLocal(f, p));
const RAY: [Local, Local] = [[52.5, -256.3, 60.5], [57.2, -317.8, 76.3]];
const angle = (stage: ClubHandStage) => {
  const [a, b] = RAY.map((p) => moveFragment(clubHandMotion(stage), f, fromLocal(f, p)));
  const [q, end] = ULNAR_AXIS.map(shaped);
  return (Math.acos(dot(normalize(sub(b, a)), normalize(sub(end, q)))) * 180) / Math.PI;
};

describe("内反手と中心化術", () => {
  it("第3中手骨と尺骨の角度が、文献の平均に合う。手の大きさは変わらない", () => {
    expect(angle("deviated")).toBeCloseTo(HAND_ANGLE, 1);
    expect(angle("centralized")).toBeCloseTo(REMAINING_ANGLE, 1);
    const [a, b] = RAY.map((p) => moveFragment(clubHandMotion("deviated"), f, fromLocal(f, p)));
    expect(distance(a, b)).toBeCloseTo(distance(...RAY), 3);
  });

  it("傾いた手は橈側を向き、尺骨は短い", () => {
    const tip = toLocal(f, fracturedPoint(radialClubHand("L", "deviated"), atlas, "metacarpal3_L", fromLocal(f, RAY[1])));
    expect(tip[0]).toBeGreaterThan(RAY[1][0] + 40);
    const [q, end] = [[3, -20, 4] as Local, ULNAR_AXIS[1]];
    expect(distance(shaped(q), shaped(end)) / distance(q, end)).toBeLessThan(0.82);
  });

  it("鋼線は尺骨の中から、第3中手骨の中を通る", () => {
    const [q, end, base, tip] = centralizationWire();
    const g = geometry("ulna_L");
    const unshaped = ULNAR_AXIS;
    for (const p of [q, end]) expect(p.every((x) => Number.isFinite(x))).toBe(true);
    for (const t of [0, 0.3, 0.6, 0.9]) expect(signedDepth(g, fromLocal(f, add(unshaped[0], scale(sub(unshaped[1], unshaped[0]), t)) as Local)), `${t}`).toBeGreaterThan(1);
    const bone = geometry("metacarpal3_L");
    const at = (p: Local) => p;
    for (const t of [0.05, 0.5, 0.9]) {
      const rest = add(RAY[0], scale(sub(RAY[1], RAY[0]), t)) as Local;
      const wire = add(base, scale(sub(tip, base), t * (distance(...RAY) / 60))) as Local;
      expect(distance(at(wire), toLocal(f, moveFragment(clubHandMotion("centralized"), f, fromLocal(f, rest))))).toBeLessThan(0.5);
      expect(distanceToSurface(bone, fromLocal(f, rest))).toBeLessThan(8);
    }
  });

  it("手根骨は尺骨の先のすぐ遠位にあり、橈骨と親指の骨は描かない", () => {
    const spec = radialClubHand("L", "centralized");
    for (const b of ABSENT) expect(spec.find((x) => x.bone === `${b}_L`)!.fragments[0].removed).toBe(true);
    const lunate = moveFragment(clubHandMotion("centralized"), f, fromLocal(f, [38.6, -238.3, 60.1]));
    expect(distance(lunate, shaped(ULNAR_AXIS[1]))).toBeLessThan(18);
    expect(SCENARIO_BY_ID["radial-club-hand-centralization"].before).toEqual(SCENARIO_BY_ID["radial-club-hand"].after);
  });
});
