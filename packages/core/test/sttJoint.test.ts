import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fragmentAt, STT_STAPLES, STT_WEAR, sttResection } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("STT 関節 (%s)", (side) => {
  const f = fractureAxes(atlas, sttResection(side)[0])!;
  const inside = (bone: string, p: Local) => insideMesh(geometry(`${bone}_${side}`), fromLocal(f, p));
  it("切除では舟状骨の遠位だけがなくなり、固定術では 3 つの骨の向かい合う面が削れる", () => {
    const excised = sttResection(side, 3);
    expect(excised.map((x) => x.bone)).toEqual([`scaphoid_${side}`]);
    expect(fragmentAt(excised[0], f, fromLocal(f, STT_WEAR.Scaphoid.p))).toBe(0);
    expect(fragmentAt(excised[0], f, fromLocal(f, [0, -55, 9]))).toBe(1);
    const fused = sttResection(side);
    expect(fused.map((x) => x.bone)).toEqual(["scaphoid", "trapezium", "trapezoid"].map((b) => `${b}_${side}`));
    expect(fragmentAt(fused[1], f, fromLocal(f, [6, -67, 14]))).toBe(1);
    expect(fragmentAt(fused[2], f, fromLocal(f, [-1, -69, 6]))).toBe(1);
  });
  it("ステープルの足は舟状骨と遠位の骨の中に、橋は骨の外にある", () => {
    for (const bone of ["trapezium", "trapezoid"] as const) {
      const [a, b, tipA, tipB] = STT_STAPLES[bone];
      const mid = (p: Local, q: Local, t: number) => p.map((v, i) => v + (q[i] - v) * t) as Local;
      for (const t of [0.4, 0.7, 1]) {
        expect(inside("scaphoid", mid(a, tipA, t)), `${bone} ${t}`).toBe(true);
        expect(inside(bone, mid(b, tipB, t)), `${bone} ${t}`).toBe(true);
      }
      for (const t of [0.2, 0.5, 0.8]) for (const x of ["scaphoid", "trapezium", "trapezoid", "metacarpal1"]) expect(inside(x, mid(a, b, t)), `${bone} ${x} ${t}`).toBe(false);
    }
  });
});
