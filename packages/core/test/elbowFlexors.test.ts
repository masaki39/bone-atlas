import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { FLEXORS, MEDIAN_FOREARM, RADIAL_FOREARM } from "../src/flexors";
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
  it.each(Object.keys(MEDIAN_FOREARM) as (keyof typeof MEDIAN_FOREARM)[])("正中神経のまわりの %s は骨を貫かない", (key) => {
    const points = MEDIAN_FOREARM[key];
    for (let i = 0; i + 1 < points.length; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const p = at(points[i].at.map((x, k) => x + (points[i + 1].at[k] - x) * t) as Local);
      for (const bone of ["humerus", "ulna", "radius"]) expect(insideMesh(geometry(`${bone}_${side}`), p), `${bone} ${i} ${t}`).toBe(false);
    }
  });
});

describe.each(["L", "R"] as Side[])("後骨間神経と回外筋 (%s)", (side) => {
  const f = limbAxes(atlas, `elbow_${side}`)!;
  it.each(Object.keys(RADIAL_FOREARM) as (keyof typeof RADIAL_FOREARM)[])("%s は骨を貫かない", (key) => {
    const points = RADIAL_FOREARM[key];
    for (let i = 0; i + 1 < points.length; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const p = fromLocal(f, points[i].at.map((x, k) => x + (points[i + 1].at[k] - x) * t) as Local);
      for (const bone of ["humerus", "ulna", "radius"]) expect(insideMesh(geometry(`${bone}_${side}`), p), `${bone} ${i} ${t}`).toBe(false);
    }
  });
});

describe("後骨間神経の深さ", () => {
  // 回外筋は橈骨 (l = 29, a = 23 のまわり) を巻くので、中心から外へ引いた線との交点で内外を比べる
  const radius = (points: { at: Local }[], angle: number) => {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    for (let i = 0; i + 1 < points.length; i++) {
      const rel = (p: Local) => [p[0] - 29, p[2] - 23];
      const [a, b] = [rel(points[i].at), rel(points[i + 1].at)];
      const [da, db] = [a[1] * c - a[0] * s, b[1] * c - b[0] * s];
      if (da * db > 0) continue;
      const t = da / (da - db);
      const r = (a[0] + (b[0] - a[0]) * t) * c + (a[1] + (b[1] - a[1]) * t) * s;
      if (r > 0) return r;
    }
    return NaN;
  };
  it("回外筋の 2 つの頭の間を通る", () => {
    for (const i of [4, 5]) {
      const [l, , a] = RADIAL_FOREARM.interosseous[i].at;
      const angle = Math.atan2(a - 23, l - 29);
      const nerve = Math.hypot(a - 23, l - 29);
      expect(nerve, `${i}`).toBeGreaterThan(radius(RADIAL_FOREARM.deepHead, angle) + 1);
      expect(nerve, `${i}`).toBeLessThan(radius(RADIAL_FOREARM.superficialHead, angle) - 1);
    }
  });
});

describe("正中神経の深さ", () => {
  const depth = (points: { at: Local }[], u: number) => {
    const i = points.findIndex((p, k) => k > 0 && p.at[1] <= u);
    const [a, b] = [points[i - 1].at, points[i].at];
    return a[2] + ((b[2] - a[2]) * (u - a[1])) / (b[1] - a[1]);
  };
  it("円回内筋の 2 つの頭の間を通り、浅指屈筋のアーチと上腕二頭筋腱膜の下をくぐる", () => {
    const nerve = (u: number) => depth(MEDIAN_FOREARM.nerve, u);
    for (const u of [-32, -40, -46]) {
      expect(nerve(u)).toBeLessThan(depth(FLEXORS.pronatorTeres.points, u) - 4);
      expect(nerve(u)).toBeGreaterThan(depth(MEDIAN_FOREARM.ulnarHead, u) + 1);
    }
    expect(MEDIAN_FOREARM.arch[1].at[2] - nerve(-65)).toBeGreaterThan(2);
    expect(MEDIAN_FOREARM.aponeurosis[1].at[2] - nerve(4)).toBeGreaterThan(2);
  });
});
