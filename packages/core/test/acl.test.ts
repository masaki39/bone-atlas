import { describe, expect, it } from "vitest";
import { anteriorTibialTranslation, limbAxes } from "../src/fracture";
import { toLocal } from "../src/anatomy";
import { posedLookup } from "../src/three/rig";
import { distance, sub } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("anterior cruciate ligament", () => {
  it("runs from the back of the lateral condyle forwards to the middle of the plateau", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const [femur, tibia] = ["acl_femur", "acl_tibia"].map((x) => toLocal(f, at(`${x}_${s}`)));
      expect(femur[0]).toBeGreaterThan(6);
      expect(Math.abs(tibia[0])).toBeLessThan(4);
      expect(tibia[2] - femur[2]).toBeGreaterThan(15);
      const angle = (Math.atan2(femur[1] - tibia[1], tibia[2] - femur[2]) * 180) / Math.PI;
      expect(angle).toBeGreaterThan(38);
      expect(angle).toBeLessThan(55);
      expect(distance(at(`acl_femur_${s}`), at(`acl_tibia_${s}`))).toBeLessThan(42);
    }
  });

  it("both tunnels stay inside the bone, wider than the 8 mm drill", () => {
    for (const s of SIDES) {
      for (const [bone, a, b] of [["femur", "acl_femur", "acl_femur_exit"], ["tibia", "acl_tibia", "acl_tibia_entry"]]) {
        const [p, q] = [at(`${a}_${s}`), at(`${b}_${s}`)];
        expect(atlas.landmark(`${b}_${s}`).meta!.clearance).toBeGreaterThan(4);
        for (let t = 0.1; t < 0.95; t += 0.1) expect(insideMesh(geometry(`${bone}_${s}`), p.map((x, i) => x + (q[i] - x) * t) as Vec3), `${bone} ${s} ${t}`).toBe(true);
      }
    }
  });

  it("the whole lower leg slides forwards when the ligament is torn", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], anteriorTibialTranslation(s, 7));
      const f = limbAxes(atlas, `tibia_${s}`)!;
      for (const id of [`acl_tibia_${s}`, `fibular_head_${s}`, `medial_malleolus_${s}`]) {
        const d = sub(g(id), at(id));
        expect(d.reduce((sum, x, i) => sum + x * f.ant[i], 0)).toBeCloseTo(7, 4);
      }
      expect(distance(g(`acl_femur_${s}`), at(`acl_femur_${s}`))).toBeCloseTo(0, 6);
    }
  });
});
