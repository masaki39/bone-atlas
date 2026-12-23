import { describe, expect, it } from "vitest";
import { fracturedPoint, ringFingerFlexion } from "../src/fracture";
import { distance, normalize, sub, dot } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;
const deg = (a: Vec3, b: Vec3) => (Math.acos(Math.min(1, dot(normalize(a), normalize(b)))) * 180) / Math.PI;

describe("Dupuytren contracture", () => {
  for (const s of ["L", "R"] as const) {
    const bone = `finger4_${s}`;
    const move = (m: { mp?: number; pip?: number }, p: Vec3) => fracturedPoint([ringFingerFlexion(s, m)], atlas, bone, p);
    const [mp, pip, cord8, cord9] = [`finger4_mp_${s}`, `finger4_pip_${s}`, `palmar_cord8_${s}`, `palmar_cord9_${s}`].map(at);

    it(`bends the MP and PIP joints toward the palm by the given angles (${s})`, () => {
      const m = { mp: 45, pip: 50 };
      expect(deg(sub(move(m, pip), mp), sub(pip, mp))).toBeCloseTo(45, 0);
      expect(deg(sub(move(m, cord9), move(m, cord8)), sub(cord9, cord8))).toBeCloseTo(95, 0);
      expect(move(m, pip)[2]).toBeGreaterThan(pip[2] + 15); // 手のひらの側へ
    });

    it(`keeps the PIP joint together within a fraction of a millimetre (${s})`, () => {
      const m = { mp: 45, pip: 50 };
      // 回転の中心は左右の平均の位置なので、実際の中心とは 0.5 mm ほど違う
      expect(Math.abs(distance(move(m, pip), mp) - distance(pip, mp))).toBeLessThan(0.6);
      expect(Math.abs(distance(move(m, cord8), move(m, pip)) - distance(cord8, pip))).toBeLessThan(1);
    });

    it(`shortens the path of the cord as the finger bends (${s})`, () => {
      const palm = at(`palmar_cord3_${s}`);
      expect(distance(palm, cord8) - distance(palm, move({ mp: 45, pip: 50 }, cord8))).toBeGreaterThan(8);
    });
  }
});
