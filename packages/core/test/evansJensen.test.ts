import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { AO_31A_TINTS, evansJensenFracture, fragmentAt, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

const f = limbAxes(atlas, "femur_L")!;
const TYPES = [1, 2, 3, 4, 5] as const;
const [HEAD, GREATER, LESSER] = AO_31A_TINTS;
/** 大転子の外側の張り出し (大腿骨の座標) */
const BULGE = fromLocal(f, [22, 10, -5]) as Vec3;
const at = (id: string) => atlas.landmark(id).position;
const tintAt = (type: (typeof TYPES)[number], p: Vec3) => {
  const spec = evansJensenFracture("L", type);
  return spec.fragments[fragmentAt(spec, f, p)].tint;
};

describe("Evans 分類 (Jensen の改変)", () => {
  it("骨片の数が型に合う", () => {
    expect(TYPES.map((t) => evansJensenFracture("L", t).fragments.length)).toEqual([2, 2, 3, 3, 4]);
  });

  it("大転子と小転子が離れる型", () => {
    expect(TYPES.map((t) => tintAt(t, BULGE) === GREATER)).toEqual([false, false, true, false, true]);
    expect(TYPES.map((t) => tintAt(t, at("lesser_trochanter_L")) === LESSER)).toEqual([false, false, false, true, true]);
    for (const t of TYPES) expect(tintAt(t, at("femoral_head_center_L"))).toBe(HEAD);
  });

  it("1 型だけ内反しない", () => {
    expect(TYPES.map((t) => evansJensenFracture("L", t).fragments.at(-2)!.rotate![2] > 0)).toEqual([false, true, true, true, true]);
    expect(toLocal(f, atlas.landmark("femoral_head_center_L").position)[1]).toBeGreaterThan(0);
  });
});
