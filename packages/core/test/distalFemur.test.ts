import { describe, expect, it } from "vitest";
import { distalFemurFracture, fractureAxes, fragmentAt, fracturedPoint } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("distal femur fracture and lateral plating", () => {
  it("the distal fragment tilts backwards and up, and the leg below follows it", () => {
    for (const s of SIDES) {
      const all = distalFemurFracture(s, { extension: 20, shortening: 12, posterior: 6 });
      const move = (bone: string, p: [number, number, number]) => fracturedPoint(all, atlas, bone, p).map((x, i) => x - p[i]);
      // 骨片の近位の端は、膝の近くより大きく後ろへ動く
      const [top, knee] = [move(`femur_${s}`, at(`distal_plate3_${s}`)), move(`femur_${s}`, at(`knee_center_${s}`))];
      expect(knee[1]).toBeGreaterThan(9);
      expect(top[2]).toBeLessThan(knee[2] - 10);
      for (const b of ["tibia", "fibula", "patella"]) expect(move(`${b}_${s}`, at(`knee_center_${s}`))[1], b).toBeGreaterThan(9);
      expect(distance(fracturedPoint(all, atlas, `femur_${s}`, at(`distal_plate10_${s}`)), at(`distal_plate10_${s}`))).toBeCloseTo(0, 6);
    }
  });

  it("the plate bridges the fracture: condylar screws hold the distal fragment, shaft screws the proximal one", () => {
    for (const s of SIDES) {
      const spec = distalFemurFracture(s)[0];
      const f = fractureAxes(atlas, spec)!;
      const g = geometry(`femur_${s}`);
      for (const i of [1, 2, 3, 4, 5]) {
        const [entry, tip] = [at(`condyle_screw${i}_${s}`), at(`condyle_screw${i}_tip_${s}`)];
        expect([entry, tip].map((p) => fragmentAt(spec, f, p)), `${s} ${i}`).toEqual([1, 1]);
        for (const t of [0.1, 0.3, 0.5, 0.7, 1]) expect(insideMesh(g, [0, 1, 2].map((k) => entry[k] + (tip[k] - entry[k]) * t) as [number, number, number]), `${s} ${i} ${t}`).toBe(true);
      }
      for (const i of [7, 9, 10]) expect([at(`distal_plate${i}_${s}`), at(`distal_plate${i}_tip_${s}`)].map((p) => fragmentAt(spec, f, p)), `${s} ${i}`).toEqual([0, 0]);
    }
  });
});
