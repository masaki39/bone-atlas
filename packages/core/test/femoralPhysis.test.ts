import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { DISTAL_FEMORAL_PHYSIS, distalFemoralPhysealFracture, fractureAxes, fragmentAt } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const along = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec3;

describe("distal femoral physeal fracture", () => {
  it("the epiphysis takes the condyles and the leg into valgus, opening on the medial side", () => {
    for (const s of SIDES) {
      const broken = distalFemoralPhysealFracture(s, { valgus: 9, lateral: 7 });
      const f = fractureAxes(atlas, broken[0])!;
      const p = posedLookup(atlas, {}, [], broken);
      const move = (id: string) => {
        const [a, b] = [at(id), p(id)].map((x) => toLocal(f, x));
        return b.map((v, i) => v - a[i]);
      };
      const [med, lat, ankle] = ["medial_epicondyle", "lateral_epicondyle", "ankle_center"].map((x) => move(`${x}_${s}`));
      expect(med[1]).toBeLessThan(-7);
      expect(Math.abs(lat[1])).toBeLessThan(4);
      expect(ankle[0]).toBeGreaterThan(40);
      expect(distance(p(`femoral_head_center_${s}`), at(`femoral_head_center_${s}`))).toBeCloseTo(0, 6);
    }
  });

  it("each screw runs from the lateral metaphyseal fragment into the shaft, parallel to the growth plate and clear of it", () => {
    for (const s of SIDES) {
      const spec = distalFemoralPhysealFracture(s)[0];
      const f = fractureAxes(atlas, spec)!;
      const g = geometry(`femur_${s}`);
      for (const i of [1, 2]) {
        const [entry, tip] = [at(`femoral_metaphyseal_screw${i}_${s}`), at(`femoral_metaphyseal_screw${i}_tip_${s}`)];
        expect([entry, tip].map((x) => fragmentAt(spec, f, x)), `${s} ${i}`).toEqual([1, 0]);
        const [a, b] = [entry, tip].map((x) => toLocal(f, x));
        expect(Math.abs(a[1] - b[1])).toBeLessThan(0.5);
        expect(Math.min(a[1], b[1]) - 6.5 / 2).toBeGreaterThan(DISTAL_FEMORAL_PHYSIS.level + 2);
        for (const t of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) expect(insideMesh(g, along(entry, tip, t)), `${s} ${i} ${t}`).toBe(true);
        expect(atlas.landmark(`femoral_metaphyseal_screw${i}_${s}`).meta?.clearance).toBeGreaterThan(3.25);
      }
    }
  });
});
