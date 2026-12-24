import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { FLEXORS } from "../src/flexors";
import { limbAxes } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const gap = (bone: string, p: Local) => {
  const { positions, index } = geometry(bone);
  // 面の上の点 (頂点と、面の重心) までの近さ
  let d = Infinity;
  const near = (q: number[]) => { d = Math.min(d, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); };
  const v = (i: number) => [positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]];
  for (let i = 0; i < index!.length; i += 3) {
    const [a, b, c] = [v(index![i]), v(index![i + 1]), v(index![i + 2])];
    [a, b, c, a.map((x, k) => (x + b[k] + c[k]) / 3)].forEach(near);
  }
  return d;
};

describe.each(["L", "R"] as Side[])("円回内筋と橈側手根屈筋 (%s)", (side) => {
  const f = limbAxes(atlas, `elbow_${side}`)!;
  const at = (p: Local) => fromLocal(f, p) as Local;
  it.each(Object.keys(FLEXORS) as (keyof typeof FLEXORS)[])("%s は内側上顆の面から起こり、骨を貫かない", (key) => {
    const { points } = FLEXORS[key];
    expect(gap(`humerus_${side}`, at(points[0].at))).toBeLessThan(6);
    for (let i = 0; i + 1 < points.length; i++) for (const t of [0, 0.25, 0.5, 0.75]) {
      if (i + t === 0) continue; // 起始は骨の面に付いている
      const p = at(points[i].at.map((x, k) => x + (points[i + 1].at[k] - x) * t) as Local);
      for (const bone of ["humerus", "ulna", "radius"]) expect(insideMesh(geometry(`${bone}_${side}`), p), `${bone} ${i} ${t}`).toBe(false);
    }
  });
  it("停止は橈骨の中ほどと第2中手骨の基部に近い", () => {
    expect(gap(`radius_${side}`, at(FLEXORS.pronatorTeres.points.at(-1)!.at))).toBeLessThan(12);
    expect(gap(`metacarpal2_${side}`, at(FLEXORS.flexorCarpiRadialis.points.at(-1)!.at))).toBeLessThan(12);
  });
});
