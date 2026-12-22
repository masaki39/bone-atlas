import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { bendPoint, fracturedPoint, fragmentAt, kneeFemur, kneeTibia, lerpFractures, limbAxes, proximalTibia, tibialPlateauFracture, tibialShaftFracture } from "../src/fracture";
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

describe("knee osteoarthritis and arthroplasty", () => {
  const { before, steps, after } = SCENARIO_BY_ID["total-knee-arthroplasty"];
  const hka = (x?: FractureSpec[], s: "L" | "R" = "L") => hipKneeAnkle(look(x), s);

  it("wear puts the knee in varus, cutting changes nothing and the components make the limb straight", () => {
    expect(hka(before.fractures)).toBeLessThan(177);
    expect(hka(steps![0].fractures)).toBeCloseTo(hka(before.fractures), 6);
    expect(Math.abs(hka(after.fractures) - 180)).toBeLessThan(1);
  });

  it("narrowing pivots on the lateral side, so only the medial side closes up", () => {
    const p = look(kneeTibia("L", { narrowing: 3 }));
    const rise = (id: string) => p(id)[1] - look()(id)[1];
    expect(rise("tibial_plateau_medial_L")).toBeGreaterThan(2);
    expect(Math.abs(rise("tibial_plateau_lateral_L"))).toBeLessThan(1);
  });

  it("the cuts take the joint surfaces but keep the epicondyles, the canal and the fibula", () => {
    for (const s of sides) {
      const at = (spec: FractureSpec, id: string) => {
        const i = fragmentAt(spec, limbAxes(atlas, spec.bone)!, atlas.landmark(`${id}_${s}`).position);
        return !!spec.fragments[i].removed;
      };
      const [femur, [tibia, fibula]] = [kneeFemur(s, "cut"), kneeTibia(s, { correction: 2, stage: "cut" })];
      for (const id of ["lateral_epicondyle", "medial_epicondyle", "femoral_canal4"]) expect(at(femur, id), id).toBe(false);
      expect(at(tibia, "knee_center")).toBe(true);
      expect(at(tibia, "tibial_nail2")).toBe(false);
      expect(at(fibula, "fibular_head")).toBe(false);
    }
  });
});

describe("tibial plateau fracture", () => {
  const SIDES = ["L", "R"] as const;
  const p = (id: string, s: string) => atlas.landmark(`${id}_${s}`).position;

  it("splits off the lateral edge and leaves the rest of the tibia in place", () => {
    for (const s of SIDES) {
      const spec = tibialPlateauFracture(s, { depression: 8, widening: 6, tilt: 4 });
      const f = limbAxes(atlas, spec.bone)!;
      const at = (id: string) => fragmentAt(spec, f, p(id, s));
      expect(["tibial_plateau_lateral", "tibial_plateau_medial", "tibial_tuberosity", "ankle_center"].map(at)).toEqual([1, 2, 2, 2]);
      const g = posedLookup(atlas, {}, [], [spec]);
      expect(toLocal(f, g(`tibial_plateau_lateral_${s}`))[0] - toLocal(f, p("tibial_plateau_lateral", s))[0]).toBeGreaterThan(5);
    }
  });

  it("raft screws run under the elevated joint surface, through the graft, and stay in the tibia", () => {
    for (const s of SIDES) {
      const spec = tibialPlateauFracture(s, { void: 10, graft: true });
      const f = limbAxes(atlas, spec.bone)!;
      for (const i of [1, 2, 3, 4]) {
        const [a, b] = [p(`raft_screw${i}`, s), p(`raft_screw${i}_tip`, s)];
        // 刺入点は外側の骨片、先端は内側の骨、途中で移植骨を通る。関節面の骨片 (0) には入らない
        const along = Array.from({ length: 41 }, (_, k) => fragmentAt(spec, f, a.map((v, j) => v + ((b[j] - v) * k) / 40) as [number, number, number]));
        expect([along[0], along[40]]).toEqual([2, 3]);
        expect(along).toContain(1);
        expect(along).not.toContain(0);
      }
      for (const i of [5, 6, 7]) for (const x of ["", "_tip"]) expect(fragmentAt(spec, f, p(`lateral_plate${i}${x}`, s))).toBe(3);
    }
  });
});
