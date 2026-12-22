import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, transverseAcetabularFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance, sub } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("transverse acetabular fracture", () => {
  it("leaves the roof on the ilium, and both columns below it on the ischiopubic half", () => {
    for (const s of SIDES) {
      const [hip] = transverseAcetabularFracture(s);
      const f = fractureAxes(atlas, hip)!;
      const part = (p: Vec3) => fragmentAt(hip, f, p);
      expect(["PSIS", "ASIS", "AIIS", "ischial_spine", "ischial_tuberosity", "symphysis_sup"].map((id) => part(at(`${id}_${s}`)))).toEqual([1, 1, 1, 0, 0, 0]);
      const [x, y, z] = at(`femoral_head_center_${s}`);
      expect(part([x, y + 25, z])).toBe(1);
      for (const dz of [-25, 25]) expect(part([x, y, z + dz])).toBe(0);
    }
  });

  it("the lower half turns about the symphysis and takes the head inwards", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], transverseAcetabularFracture(s, { displaced: 10 }));
      const move = (id: string) => sub(g(id), at(id));
      const inward = (id: string) => move(id)[0] * (s === "L" ? -1 : 1);
      expect(inward(`ischial_spine_${s}`)).toBeGreaterThan(8);
      expect(inward(`femoral_head_center_${s}`)).toBeGreaterThan(6);
      expect(move(`femoral_head_center_${s}`)[2]).toBeLessThan(0);
      expect(distance(g(`symphysis_sup_${s}`), at(`symphysis_sup_${s}`))).toBeLessThan(3);
      expect(distance(g(`ASIS_${s}`), at(`ASIS_${s}`))).toBeCloseTo(0, 6);
    }
  });

  it("the screw and the plate both bridge the fracture, clear of the joint", () => {
    for (const s of SIDES) {
      const [hip] = transverseAcetabularFracture(s);
      const f = fractureAxes(atlas, hip)!;
      const [a, b] = [at(`anterior_column_screw1_${s}`), at(`anterior_column_screw1_tip_${s}`)];
      expect([a, b].map((p) => fragmentAt(hip, f, p))).toEqual([1, 0]);
      expect(atlas.landmark(`anterior_column_screw1_${s}`).meta!.clearance).toBeGreaterThan(3.25);
      for (let t = 0.1; t < 1; t += 0.1) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        expect(insideMesh(geometry(`hip_${s}`), p), `${s} ${t}`).toBe(true);
        expect(distance(p, at(`femoral_head_center_${s}`))).toBeGreaterThan(23 + 3.25 + 2);
      }
      expect([1, 3, 7, 8].map((i) => fragmentAt(hip, f, at(`wall_plate${i}_tip_${s}`)))).toEqual([0, 0, 1, 1]);
    }
  });
});
