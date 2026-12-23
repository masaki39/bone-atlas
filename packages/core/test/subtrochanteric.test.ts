import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, limbAxes, moveFragment, subtrochantericFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("subtrochanteric fracture", () => {
  it("both trochanters stay on the proximal fragment, and the line runs within 5 cm below the lesser trochanter", () => {
    for (const s of SIDES) {
      const spec = subtrochantericFracture(s);
      const f = fractureAxes(atlas, spec)!;
      for (const id of ["femoral_head_center", "greater_trochanter", "lesser_trochanter"]) expect(fragmentAt(spec, f, at(`${id}_${s}`)), id).toBe(0);
      const less = at(`lesser_trochanter_${s}`);
      for (const n of [1, 2]) for (let j = 1; j <= 12; j++) {
        const p = at(`femoral_cerclage${n}_${j}_${s}`);
        const below = [...p] as Vec3;
        below[1] = less[1] - 50;
        expect(fragmentAt(spec, f, below)).toBe(1);
      }
    }
  });

  it("the proximal fragment flexes, abducts and rotates externally", () => {
    for (const s of SIDES) {
      const k = s === "L" ? 1 : -1;
      const spec = subtrochantericFracture(s, { flexion: 30, abduction: 14, external: 15 });
      const f = fractureAxes(atlas, spec)!;
      const move = (id: string) => {
        const p = at(`${id}_${s}`);
        return moveFragment(spec.fragments[0], f, p).map((v, i) => v - p[i]);
      };
      const end = move("femoral_nail_bend");
      expect(end[2]).toBeGreaterThan(20); // 前へ
      expect(end[0] * k).toBeGreaterThan(5); // 外へ
      const turned = moveFragment({ ...spec.fragments[0], rotate: [0, 15, 0] }, f, at(`greater_trochanter_${s}`));
      expect(turned[2]).toBeLessThan(at(`greater_trochanter_${s}`)[2]); // 外旋で大転子はうしろへ
    }
  });

  it("each wire crosses the fracture and lies on the surface of the shaft", () => {
    for (const s of SIDES) {
      const spec = subtrochantericFracture(s);
      const f = limbAxes(atlas, `femur_${s}`)!;
      const g = geometry(`femur_${s}`);
      for (const n of [1, 2]) {
        const p = Array.from({ length: 12 }, (_, j) => at(`femoral_cerclage${n}_${j + 1}_${s}`));
        for (const q of p) {
          expect(insideMesh(g, q)).toBe(false);
          expect(distanceToSurface(g, q)).toBeLessThan(1.2);
        }
        expect(new Set(p.map((q) => fragmentAt(spec, f, q))).size).toBe(2);
        expect(Math.abs(toLocal(f, p[3])[0])).toBeGreaterThan(10);
      }
    }
  });

  it("the muscles end on the trochanters and stay outside the bones", () => {
    for (const s of SIDES) {
      const [hip, femur] = [geometry(`hip_${s}`), geometry(`femur_${s}`)];
      expect(distance(at(`iliopsoas9_${s}`), at(`lesser_trochanter_${s}`))).toBeLessThan(1);
      expect(distance(at(`gluteus_medius8_${s}`), at(`greater_trochanter_${s}`))).toBeLessThan(20);
      for (const key of ["iliopsoas", "gluteus_medius"]) for (let i = 1; i <= 7; i++) for (const g of [hip, femur]) expect(insideMesh(g, at(`${key}${i}_${s}`)), `${key}${i}`).toBe(false);
      // 腸腰筋は股関節の前を通る
      expect(at(`iliopsoas6_${s}`)[2]).toBeGreaterThan(at(`femoral_head_center_${s}`)[2] + 25);
    }
  });
});
