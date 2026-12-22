import { describe, expect, it } from "vitest";
import { limbAxes, proximalRowCarpectomy, snacWrist } from "../src/fracture";
import { fromLocal, toLocal } from "../src/anatomy";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const along = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec3;

describe("wrist arthritis", () => {
  it("SNAC: the lunate tilts dorsally and the capitate settles proximally and dorsally", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      const p = posedLookup(atlas, {}, [], snacWrist(s));
      const axis = (l: (id: string) => Vec3) => {
        const [a, b] = ["prox", "dist"].map((e) => toLocal(f, l(`lunate_axis_${e}_${s}`)));
        return (Math.atan2(a[2] - b[2], a[1] - b[1]) * 180) / Math.PI;
      };
      // 遠位の面が背側を向くので、遠位の点が背側へ寄る
      expect(axis(p) - axis(at)).toBeGreaterThan(15);
      expect(axis(p) - axis(at)).toBeLessThan(21);
      const id = `wrist_wear_capitolunate_${s}`;
      const [a, b] = [at(id), p(id)].map((x) => toLocal(f, x));
      expect(b[1]).toBeGreaterThan(a[1]);
      expect(b[2]).toBeLessThan(a[2]);
    }
  });

  it("the markers of the worn joints lie on the bone, close to the opposing bone", () => {
    for (const s of SIDES)
      for (const [key, bone, other] of [["styloid", "radius", "scaphoid"], ["scaphocapitate", "capitate", "scaphoid"], ["capitolunate", "capitate", "lunate"]]) {
        const p = at(`wrist_wear_${key}_${s}`);
        expect(distanceToSurface(geometry(`${bone}_${s}`), p), key + s).toBeLessThan(0.2);
        expect(distanceToSurface(geometry(`${other}_${s}`), p), key + s).toBeLessThan(5);
      }
  });

  it("each four-corner screw has its ends in the two bones it joins, and the two do not touch", () => {
    for (const s of SIDES) {
      const lines = ([["capitolunate", "capitate", "lunate"], ["triquetrocapitate", "triquetrum", "capitate"]] as const).map(([key, from, to]) => {
        const [a, b] = ["entry", "tip"].map((e) => at(`four_corner_${key}_${e}_${s}`));
        expect(insideMesh(geometry(`${from}_${s}`), along(a, b, 0.15)), key + s).toBe(true);
        // 入口の手前に、残っている骨がない (外から入れられる)
        for (const bone of ["lunate", "triquetrum", "capitate", "hamate", "trapezium", "trapezoid", "pisiform", "metacarpal3", "radius", "ulna"]) for (const d of [1.5, 4, 8]) expect(insideMesh(geometry(`${bone}_${s}`), along(a, b, -d / distance(a, b))), `${key}${s} ${bone}`).toBe(false);
        expect(insideMesh(geometry(`${to}_${s}`), b), key + s).toBe(true);
        expect(distanceToSurface(geometry(`${to}_${s}`), b)).toBeGreaterThan(1.5);
        return Array.from({ length: 41 }, (_, i) => along(a, b, i / 40));
      });
      expect(Math.min(...lines[0].flatMap((p) => lines[1].map((q) => distance(p, q))))).toBeGreaterThan(3);
    }
  });

  it("after proximal row carpectomy the capitate head comes close to the radius without entering it", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      const cut = proximalRowCarpectomy(s);
      expect(cut.filter((x) => x.fragments[0].removed).map((x) => x.bone.slice(0, -2)).sort()).toEqual(["lunate", "scaphoid", "triquetrum"]);
      const move = cut.find((x) => x.bone === `capitate_${s}`)!.fragments[0].shift!;
      const g = geometry(`capitate_${s}`);
      const radius = geometry(`radius_${s}`);
      let nearest = Infinity;
      for (let i = 0; i < g.positions.length; i += 3) {
        const q = toLocal(f, [g.positions[i], g.positions[i + 1], g.positions[i + 2]]);
        if (q[1] < -60) continue;
        const p = fromLocal(f, [q[0] + move[0], q[1] + move[1], q[2] + move[2]]);
        expect(insideMesh(radius, p)).toBe(false);
        nearest = Math.min(nearest, distanceToSurface(radius, p));
      }
      expect(nearest).toBeLessThan(2.5);
    }
  });
});
