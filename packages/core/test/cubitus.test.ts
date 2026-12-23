import { describe, expect, it } from "vitest";
import { bendPoint, cubitusVarus, fractureAxes, fragmentAt, fracturedPoint, moveFragment } from "../src/fracture";
import { carryingAngle } from "../src/measures";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const SIDES = ["L", "R"] as const;
const angle = (s: "L" | "R", specs: ReturnType<typeof cubitusVarus>) =>
  carryingAngle((id): Vec3 => {
    const l = atlas.landmark(id);
    return fracturedPoint(specs, atlas, l.bone, l.position);
  }, s);

describe("内反肘", () => {
  it.each(SIDES)("正常は外反で、変形で 30° 内反し、くさびを閉じると元の向きに戻る (%s)", (s) => {
    const normal = angle(s, []);
    // このモデルの肘は、ほぼまっすぐ (約 1° の外反)。画面の推定値にも書いてある
    expect(normal).toBeGreaterThan(0);
    expect(normal).toBeLessThan(5);
    expect(angle(s, cubitusVarus(s))).toBeCloseTo(normal - 30, 0);
    expect(angle(s, cubitusVarus(s, 0))).toBeCloseTo(normal - 30, 0);
    expect(angle(s, cubitusVarus(s, 1))).toBeCloseTo(normal, 0);
  });

  it.each(SIDES)("くさびは肘頭窩より上の外側にあり、内側の皮質は残る (%s)", (s) => {
    const spec = cubitusVarus(s, 0)[0];
    const f = fractureAxes(atlas, spec)!;
    const part = (l: number, u: number) => fragmentAt(spec, f, f.origin.map((v, i) => v + f.left[i] * l + f.up[i] * u) as Vec3);
    expect(part(17, 50)).toBe(1);
    expect(part(17, 62)).toBe(0);
    expect(part(17, 38)).toBe(2);
    expect(part(-13, 50)).not.toBe(1);
  });

  it.each(SIDES)("鋼線は骨の中を通って骨切りをまたぐ (%s)", (s) => {
    const spec = cubitusVarus(s, 1)[0];
    const f = fractureAxes(atlas, spec)!;
    const g = geometry(`humerus_${s}`);
    const [shaft, , distal] = spec.fragments.map((m) => {
      const positions = new Float32Array(g.positions.length);
      for (let i = 0; i < positions.length; i += 3) positions.set(moveFragment(m, f, bendPoint(spec, f, [g.positions[i], g.positions[i + 1], g.positions[i + 2]])), i);
      return { ...g, positions };
    });
    for (const i of [1, 2, 3]) {
      const [entry, tip] = ["", "_tip"].map((x) => {
        const l = atlas.landmark(`cubitus_pin${i}${x}_${s}`);
        return { at: fracturedPoint([spec], atlas, l.bone, l.position), part: fragmentAt(spec, f, bendPoint(spec, f, l.position)) };
      });
      expect([entry.part, tip.part]).toEqual([2, 0]);
      const length = distance(entry.at, tip.at);
      for (let x = 7; x < length - 9; x += 3) {
        const p = entry.at.map((v, k) => v + ((tip.at[k] - v) * x) / length) as Vec3;
        expect(Math.max(signedDepth(shaft, p), signedDepth(distal, p)), `${i} ${x}`).toBeGreaterThan(0.8);
      }
    }
  });
});
