import { describe, expect, it } from "vitest";
import type { Local } from "../src/anatomy";
import { limbAxes, neerFracture, NEER_TINTS, LESSER_TUBEROSITY_CENTER, type NeerPattern } from "../src/fracture";
import { toLocal } from "../src/anatomy";
import { atlas } from "./helpers";

type Part = keyof typeof NEER_TINTS;
const parts = (pattern: NeerPattern) => Object.fromEntries(neerFracture("L", pattern).fragments.map((x) => [Object.entries(NEER_TINTS).find(([, c]) => c === x.tint)![0], x])) as Record<Part, ReturnType<typeof neerFracture>["fragments"][number]>;
const move = (p: Record<Part, { shift?: number[]; rotate?: number[] }>, a: Part, b: Part) => {
  const d = [0, 1, 2].map((i) => (p[a].shift?.[i] ?? 0) - (p[b].shift?.[i] ?? 0));
  const r = [0, 1, 2].map((i) => (p[a].rotate?.[i] ?? 0) - (p[b].rotate?.[i] ?? 0));
  return { mm: Math.hypot(...d), deg: Math.hypot(...r) };
};
/** 基準 (1 cm・45°) を超えて離れているか */
const apart = (pattern: NeerPattern, a: Part, b: Part) => {
  const { mm, deg } = move(parts(pattern), a, b);
  return mm > 10 || deg > 45;
};

describe("Neer classification", () => {
  it("counts the displaced segments by 1 cm or 45°", () => {
    const pairs = (x: NeerPattern) => [apart(x, "head", "shaft"), apart(x, "greater", "head"), apart(x, "lesser", "head")];
    expect(pairs("none")).toEqual([false, false, false]);
    expect(pairs("one")).toEqual([false, false, false]);
    expect(pairs("neck")).toEqual([true, false, false]);
    expect(pairs("greater")).toEqual([false, true, false]);
    expect(pairs("three")).toEqual([true, true, false]);
    expect(pairs("four")).toEqual([true, true, true]);
    expect(pairs("valgus")).toEqual([true, true, true]);
  });

  it("the head turns into varus in the four-part and into valgus in the impacted type", () => {
    expect(parts("four").head.rotate![2]).toBeGreaterThan(45);
    expect(parts("valgus").head.rotate![2]).toBeLessThan(-45);
  });

  it("each landmark lies in its own segment", () => {
    const f = limbAxes(atlas, "humerus_L")!;
    const at = (p: Local) => neerFracture("L", "none").fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))!.tint;
    const lm = (id: string) => toLocal(f, atlas.point(id)!);
    expect(at(lm("humeral_head_apex_L"))).toBe(NEER_TINTS.head);
    expect(at(lm("greater_tuberosity_L"))).toBe(NEER_TINTS.greater);
    expect(at(LESSER_TUBEROSITY_CENTER)).toBe(NEER_TINTS.lesser);
    expect(at([12, -80, 0])).toBe(NEER_TINTS.shaft);
  });
});
