import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { bendPoint, COXA_SHAFT_OUT, COXA_VALGUS, coxaVara, fragmentAt, limbAxes, moveFragment, VALGUS_PLATE } from "../src/fracture";
import { measureById, SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const frame = (s: string) => limbAxes(atlas, `femur_${s}`)!;

describe("coxa vara", () => {
  it("the neck-shaft angle drops below 100 degrees and the osteotomy brings it back", () => {
    const nsa = (id: string, when: "before" | "after") => measureById("NSA-L").compute(posedLookup(atlas, {}, [], SCENARIO_BY_ID[id][when].fractures));
    expect(nsa("coxa-vara", "before")).toBeGreaterThan(120);
    expect(nsa("coxa-vara", "after")).toBeLessThan(100);
    expect(nsa("coxa-vara", "after")).toBeGreaterThan(80);
    expect(nsa("coxa-vara-valgus-osteotomy", "after")).toBeGreaterThan(115);
    expect(nsa("coxa-vara-valgus-osteotomy", "after")).toBeLessThan(135);
  });

  it("the head stays in the acetabulum, the femur rides up, and the osteotomy lengthens the leg", () => {
    for (const s of SIDES) {
      const rest = posedLookup(atlas, {});
      const up = (id: string, cut?: "closed") => toLocal(frame(s), posedLookup(atlas, {}, [], [coxaVara(s, { cut })])(`${id}_${s}`)).map((v, i) => v - toLocal(frame(s), rest(`${id}_${s}`))[i]);
      expect(Math.hypot(...up("femoral_head_center"))).toBeLessThan(1);
      expect(Math.hypot(...up("femoral_head_center", "closed"))).toBeLessThan(1);
      expect(up("femoral_shaft_dist")[1]).toBeGreaterThan(15);
      expect(up("femoral_shaft_dist", "closed")[1]).toBeLessThan(up("femoral_shaft_dist")[1] - 5);
    }
  });

  it("every screw stays inside the bone, short of the growth plate, and the cut surfaces meet", () => {
    for (const s of SIDES) {
      const f = frame(s);
      const spec = coxaVara(s, { cut: "closed" });
      const g = geometry(`femur_${s}`);
      const positions = new Float32Array(g.positions.length);
      for (let i = 0; i < positions.length; i += 3) positions.set(bendPoint(spec, f, [g.positions[i], g.positions[i + 1], g.positions[i + 2]]), i);
      VALGUS_PLATE.forEach(([hole, tip], n) => {
        const at = (t: number) => hole.map((v, i) => v + (tip[i] - v) * t) as Vec3;
        const label = `${s} screw ${n + 1}`;
        for (const t of [0.12, 0.4, 0.7, 0.92]) {
          expect(insideMesh({ ...g, positions }, fromLocal(f, at(t))), `${label} at ${t}`).toBe(true);
          expect(fragmentAt(spec, f, fromLocal(f, at(t))), label).toBe(n < 3 ? spec.fragments.length - 1 : 0);
        }
        expect(insideMesh({ ...g, positions }, fromLocal(f, at(-0.08))), `${label} hole`).toBe(false);
      });
      // 楔の上の面の外側の端と、骨幹の切り口の外側の端
      const w = THREE.MathUtils.degToRad(COXA_VALGUS);
      const len = 30;
      const upper = moveFragment(spec.fragments.at(-1)!, f, fromLocal(f, [-15.6 + len * Math.cos(w), -50 + len * Math.sin(w), -6]));
      const lower = moveFragment(spec.fragments[0], f, fromLocal(f, [-15.6 + len, -50, -6]));
      expect(new THREE.Vector3(...upper).distanceTo(new THREE.Vector3(...lower))).toBeCloseTo(COXA_SHAFT_OUT, 1);
    }
  });
});
