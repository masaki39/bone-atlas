import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { AO_SPINE_TINTS, aoSpineInjury, type AoSpineType, limbAxes, T12_JOINT } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Local } from "../src/anatomy";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const posed = (type: AoSpineType) => {
  const { joints, fractures } = aoSpineInjury(type);
  return posedLookup(atlas, { joints }, [], fractures);
};
const rest = posedLookup(atlas, {});
const tints = (type: AoSpineType) => new Set(aoSpineInjury(type).fractures.flatMap((x) => x.fragments.map((y) => y.tint)).filter(Boolean));
/** L1 の点がどの骨片か。折れていない所は undefined */
const at = (type: AoSpineType, p: Local) => aoSpineInjury(type).fractures[0]?.fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k));

describe("AO Spine thoracolumbar classification", () => {
  it("the joint centre matches the one in the atlas", () => {
    const pivot = atlas.manifest.joints!.find((x) => x.id === "T12")!.pivot;
    expect(distance(fromLocal(limbAxes(atlas, "L1")!, T12_JOINT), pivot)).toBeLessThan(0.5);
  });

  it("only A3 and A4 push the posterior wall into the canal", () => {
    const wall: Local = [0, 6, -15];
    for (const type of ["A0", "A1", "A2"] as const) expect(at(type, wall)?.tint).toBeUndefined();
    const back = (["A3", "A4"] as const).map((type) => at(type, wall)!.shift![2]);
    expect(back[0]).toBeLessThan(-3);
    expect(back[1]).toBeLessThan(back[0]);
  });

  it("the lower endplate breaks only in A4 and A2", () => {
    const lower: Local = [0, -10, 10];
    for (const type of ["A1", "A3"] as const) expect(at(type, lower)?.tint).toBeUndefined();
    for (const type of ["A2", "A4"] as const) expect(at(type, lower)?.tint).toBeDefined();
    expect(tints("A4")).toEqual(new Set(AO_SPINE_TINTS));
  });

  it("in B1 the broken upper half of L1 and T12 move as one", () => {
    const gap = (get: typeof rest) => distance(get("T12_inf_ant"), get("L1_sup_ant")) + distance(get("T12_inf_post"), get("L1_sup_post"));
    expect(Math.abs(gap(posed("B1")) - gap(rest))).toBeLessThan(1);
  });

  it("B2 opens the back, B3 opens the front, C shifts forward", () => {
    const spinous = (get: typeof rest) => distance(get("T12_spinous"), get("L1_spinous"));
    const front = (get: typeof rest) => distance(get("T12_inf_ant"), get("L1_sup_ant"));
    expect(spinous(posed("B2"))).toBeGreaterThan(spinous(rest) + 10);
    expect(front(posed("B3"))).toBeGreaterThan(front(rest) + 5);
    expect(posed("C")("T12_inf_post")[2] - rest("T12_inf_post")[2]).toBeGreaterThan(8);
  });
});
