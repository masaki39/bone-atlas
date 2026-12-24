import { describe, expect, it } from "vitest";
import { elbowDislocation, MASON_TINTS, masonFracture } from "../src/fracture";

const radius = (type: 1 | 2 | 3 | 4) => masonFracture("L", type).find((x) => x.bone === "radius_L")!.fragments;
const length = (v: readonly number[] = [0, 0, 0]) => Math.hypot(...v);

describe("Mason classification", () => {
  it("type I moves less than 2 mm, type II more", () => {
    expect(masonFracture("L", 0)).toEqual([]);
    expect(length(radius(1)[0].shift)).toBeLessThan(2);
    expect(length(radius(2)[0].shift)).toBeGreaterThan(2);
    expect([radius(1).length, radius(2).length]).toEqual([2, 2]);
  });

  it("type III breaks the whole head into pieces, each with its own colour", () => {
    expect(radius(3).map((x) => x.tint)).toEqual([...MASON_TINTS, undefined]);
    for (const x of radius(3).slice(0, 3)) expect(length(x.shift)).toBeGreaterThan(2);
  });

  it("type IV dislocates the elbow without breaking the ulna", () => {
    const spec = masonFracture("L", 4);
    const plain = elbowDislocation("L");
    expect(spec.find((x) => x.bone === "ulna_L")).toEqual(plain.find((x) => x.bone === "ulna_L"));
    expect(radius(4)[0].tint).toBe(MASON_TINTS[0]);
    expect(radius(4)[1].shift).toEqual(plain.find((x) => x.bone === "radius_L")!.fragments[0].shift);
    for (const type of [1, 2, 3] as const) expect(masonFracture("L", type).map((x) => x.bone)).toEqual(["radius_L"]);
  });
});
