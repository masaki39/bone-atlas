import { describe, expect, it } from "vitest";
import { type Local, toLocal } from "../src/anatomy";
import { AO_33_TINTS, ao33Fracture, type Ao33Type, limbAxes } from "../src/fracture";
import { atlas, geometry } from "./helpers";

const [MAIN, MEDIAL, THIRD, CRUSHED] = AO_33_TINTS;
const TYPES: Ao33Type[] = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"];
const femur = limbAxes(atlas, "femur_L")!;
const vertices = (() => {
  const p = geometry("femur_L").positions;
  return Array.from({ length: p.length / 3 }, (_, i): Local => [p[3 * i], p[3 * i + 1], p[3 * i + 2]]);
})();
const local = vertices.map((v) => toLocal(femur, v));
/** 関節面の点: 外側顆と内側顆の、いちばん下といちばん後ろ */
const joint = ([(p: Local) => p[1], (p: Local) => p[2]] as const).flatMap((key) =>
  [1, -1].map((s) => vertices[local.reduce((best, p, i) => (p[1] < -340 && s * (p[0] - 2) > 8 && (best < 0 || key(p) < key(local[best])) ? i : best), -1)]),
);
const tint = (type: Ao33Type, world: Local) => {
  const f = ao33Fracture("L", type)[0];
  const p = toLocal(f.frame ? limbAxes(atlas, f.frame)! : femur, world);
  return f.fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))!.tint;
};
const joints = (type: Ao33Type) => joint.map((p) => tint(type, p));

describe("AO/OTA 33 classification", () => {
  it("the joint surface stays whole in A, partly attached in B, and fully separated in C", () => {
    expect(joints("A1")).toEqual([undefined, undefined, undefined, undefined]);
    for (const type of ["A2", "A3"] as const) expect(new Set(joints(type))).toEqual(new Set([MAIN]));
    for (const type of ["B1", "B2", "B3"] as const) expect(new Set(joints(type))).toEqual(new Set([MAIN, undefined]));
    for (const type of ["C1", "C2", "C3"] as const) {
      expect(joints(type)).not.toContain(undefined);
      expect(joints(type)).toContain(MEDIAL);
    }
  });

  it("B1 is the lateral condyle, B2 the medial, and B3 only the back of the lateral one", () => {
    expect(joints("B1")).toEqual([MAIN, undefined, MAIN, undefined]);
    expect(joints("B2")).toEqual([undefined, MAIN, undefined, MAIN]);
    expect(joints("B3")[2]).toBe(MAIN);
    expect([joints("B3")[1], joints("B3")[3]]).toEqual([undefined, undefined]);
  });

  it("the metaphysis is crushed only in A3, C2 and C3, and a third joint fragment is only in C3", () => {
    const has = (type: Ao33Type, t: string) => ao33Fracture("L", type)[0].fragments.some((x) => x.tint === t);
    expect(TYPES.filter((t) => has(t, CRUSHED))).toEqual(["A3", "C2", "C3"]);
    expect(TYPES.filter((t) => has(t, THIRD))).toEqual(["C3"]);
  });
});
