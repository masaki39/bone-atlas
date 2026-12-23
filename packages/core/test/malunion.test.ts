import { describe, expect, it } from "vitest";
import { distalRadiusMalunion, fractureAxes, fragmentAt, fracturedPoint, limbAxes } from "../src/fracture";
import { toLocal } from "../src/anatomy";
import { MEASURES } from "../src/measures";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

const SIDES = ["L", "R"] as const;
const measure = (id: string, closed: number, s: "L" | "R") => {
  const specs = distalRadiusMalunion(s, closed);
  return MEASURES.find((m) => m.id === `${id}-${s}`)!.compute((x): Vec3 => {
    const l = atlas.landmark(x);
    return fracturedPoint(specs, atlas, l.bone, l.position);
  });
};

describe("橈骨遠位端の変形治癒", () => {
  it.each(SIDES)("掌側への傾きが 30° 減って背側を向き、尺骨が相対的に長くなる (%s)", (s) => {
    expect(measure("VT", 0, s) - measure("VT", 1, s)).toBeCloseTo(30, 0);
    expect(measure("VT", 1, s)).toBeLessThan(-10);
    const longer = measure("UV", 1, s) - measure("UV", 0, s);
    expect(longer).toBeGreaterThan(2);
    expect(longer).toBeLessThan(9);
  });

  it.each(SIDES)("癒合した形では、無くなった骨の上と下の面が合わさる (%s)", (s) => {
    const specs = distalRadiusMalunion(s, 1);
    const f = limbAxes(atlas, `radius_${s}`)!;
    // 下の切り口を遠位の骨片と一緒に動かすと、上の切り口と同じ平面に乗る
    const p = (name: string, i: number) => atlas.landmark(`radius_wedge_${name}${i}_${s}`).position;
    const height = (q: Vec3) => {
      const [, u, a] = toLocal(f, q);
      return 0.97 * u + 0.243 * a + 20;
    };
    const down = 0.05; // 面の少し下 (遠位の骨片の中)
    for (let i = 1; i <= 10; i++) {
      expect(Math.abs(height(p("upper", i)))).toBeLessThan(0.05);
      const q = p("lower", i).map((v, k) => v - f.up[k] * down) as Vec3;
      expect(Math.abs(height(fracturedPoint(specs, atlas, `radius_${s}`, q)))).toBeLessThan(0.2);
    }
    // 背側 (5・6) のほうが掌側 (1・10) より厚い
    expect(distance(p("upper", 5), p("lower", 5))).toBeGreaterThan(distance(p("upper", 1), p("lower", 1)) + 4);
  });

  it.each(SIDES)("プレートの骨幹のスクリューは近位の骨片、遠位のスクリューは遠位の骨片に入る (%s)", (s) => {
    const spec = distalRadiusMalunion(s, 0)[0];
    const part = (id: string) => fragmentAt(spec, fractureAxes(atlas, spec)!, atlas.landmark(`${id}_${s}`).position);
    for (const i of [1, 2, 3]) for (const x of [`volar_plate${i}`, `volar_plate${i}_tip`]) expect(part(x), x).toBe(0);
    for (const i of [1, 2, 3, 4]) for (const x of [`volar_peg${i}`, `volar_peg${i}_tip`]) expect(part(x), x).toBe(2);
  });
});
