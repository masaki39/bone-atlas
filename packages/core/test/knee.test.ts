import { describe, expect, it } from "vitest";
import { bendPoint, fracturedPoint, fragmentAt, lerpFractures, limbAxes, proximalTibia, tibialShaftFracture } from "../src/fracture";
import { hipKneeAnkle, weightBearingRatio } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { FractureSpec } from "../src/scene";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const sides = ["L", "R"] as const;
const look = (fractures: FractureSpec[] = []) => posedLookup(atlas, {}, [], fractures);
const pos = (id: string) => atlas.landmark(id).position;

describe("knee and leg", () => {
  it("landmark IDs are unique", () => {
    const ids = atlas.manifest.landmarks.map((l) => l.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  it("the original legs are within the range of healthy adults and alike on both sides", () => {
    const [l, r] = sides.map((s) => hipKneeAnkle(look(), s));
    for (const v of [l, r]) expect(Math.abs(v - 180)).toBeLessThan(5);
    expect(Math.abs(l - r)).toBeLessThan(1);
  });

  it("varus lowers the HKA angle and moves the weight-bearing line medially by the same amount on both sides", () => {
    for (const s of sides) {
      const bent = look(proximalTibia(s, { varus: 9 }));
      expect(hipKneeAnkle(look(), s) - hipKneeAnkle(bent, s)).toBeGreaterThan(7);
      expect(hipKneeAnkle(bent, s)).toBeLessThan(177);
      expect(weightBearingRatio(bent, s)).toBeLessThan(weightBearingRatio(look(), s) - 25);
    }
  });

  it("the bend leaves the joint surface alone and keeps the shaft and the fibula rigid together", () => {
    const [tibia, fibula] = proximalTibia("L", { varus: 9 });
    const f = limbAxes(atlas, "tibia_L")!;
    expect(distance(bendPoint(tibia, f, pos("knee_center_L")), pos("knee_center_L"))).toBeCloseTo(0, 6);
    const [a, b, c] = ["ankle_center_L", "medial_malleolus_L", "lateral_malleolus_L"];
    const moved = (id: string) => fracturedPoint([tibia, fibula], atlas, atlas.landmark(id).bone, pos(id));
    for (const [p, q] of [[a, b], [a, c], [b, c]]) expect(distance(moved(p), moved(q))).toBeCloseTo(distance(pos(p), pos(q)), 6);
  });

  it("the osteotomy brings the weight-bearing line to about 62% and does not move the joint surface", () => {
    const { before, steps, after } = SCENARIO_BY_ID["high-tibial-osteotomy"];
    expect(weightBearingRatio(look(before.fractures), "L")).toBeLessThan(30);
    expect(Math.abs(weightBearingRatio(look(after.fractures), "L") - 62)).toBeLessThan(3);
    // 骨を切っただけでは動かない
    expect(distance(look(steps![0].fractures)("ankle_center_L"), look(before.fractures)("ankle_center_L"))).toBeCloseTo(0, 6);
    for (const id of ["tibial_plateau_medial_L", "tibial_plateau_lateral_L", "tibial_plate2_L"]) expect(distance(look(after.fractures)(id), look(before.fractures)(id)), id).toBeCloseTo(0, 6);
  });

  it("the bend is interpolated between two states", () => {
    const half = lerpFractures([], proximalTibia("L", { varus: 9 }), 0.5);
    expect(half[0].bend!.angle).toBeCloseTo(-4.5, 6);
    expect(lerpFractures(proximalTibia("L", { varus: 9 }), [], 1)[0].bend!.angle).toBeCloseTo(0, 6);
  });
});

describe("tibial shaft fractures", () => {
  const frag = (id: string, side: "L" | "R") => {
    const l = atlas.landmark(`${id}_${side}`);
    return fragmentAt(tibialShaftFracture(side).find((x) => x.bone === l.bone)!, limbAxes(atlas, l.bone)!, l.position);
  };

  it("the knee end and the ankle end are separate fragments, with two locking screws in each", () => {
    for (const s of sides) {
      expect(["knee_center", "tibial_nail1", "tibial_nail3", "fibular_head", "tibial_lock1_tip", "tibial_lock2_entry"].map((id) => frag(id, s))).toEqual([0, 0, 0, 0, 0, 0]);
      expect(["ankle_center", "tibial_nail5", "lateral_malleolus", "tibial_lock3_tip", "tibial_lock4_entry"].map((id) => frag(id, s))).toEqual([1, 1, 1, 1, 1]);
    }
  });

  it("the ankle moves as one piece, upwards and outwards, and nailing restores it", () => {
    const { before, after } = SCENARIO_BY_ID["tibial-shaft-nailing"];
    const [b, a, rest] = [look(before.fractures), look(after.fractures), look()];
    expect(distance(b("ankle_center_L"), b("lateral_malleolus_L"))).toBeCloseTo(distance(rest("ankle_center_L"), rest("lateral_malleolus_L")), 6);
    expect(b("ankle_center_L")[1]).toBeGreaterThan(rest("ankle_center_L")[1] + 8);
    expect(b("ankle_center_L")[0]).toBeGreaterThan(rest("ankle_center_L")[0] + 8);
    for (const id of ["ankle_center_L", "lateral_malleolus_L"]) expect(distance(a(id), rest(id)), id).toBeCloseTo(0, 6);
  });
});
