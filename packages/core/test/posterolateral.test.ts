import { describe, expect, it } from "vitest";
import { lateralKneeOpening } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("posterolateral corner of the knee", () => {
  it("the collateral ligament has the published length and stays outside the bones", () => {
    for (const s of SIDES) for (const key of ["upper", "lower", "graft"]) {
      const p = Array.from({ length: 8 }, (_, i) => at(`fcl_${key}${i + 1}_${s}`));
      expect(distanceToSurface(geometry(`femur_${s}`), p[0])).toBeLessThan(0.5);
      expect(distanceToSurface(geometry(`fibula_${s}`), p[7])).toBeLessThan(0.5);
      for (const q of p.slice(1, 7)) for (const b of ["femur", "tibia", "fibula"]) expect(insideMesh(geometry(`${b}_${s}`), q), `${key} ${s} ${b}`).toBe(false);
      const length = p.slice(1).reduce((sum, q, i) => sum + distance(q, p[i]), 0);
      expect(length).toBeGreaterThan(60);
      expect(length).toBeLessThan(75);
    }
  });

  it("the popliteus starts 18.5 mm away, passes deep to the collateral ligament and clears the bones", () => {
    for (const s of SIDES) {
      const k = s === "L" ? 1 : -1;
      expect(Math.abs(distance(at(`popliteus1_${s}`), at(`fcl_graft1_${s}`)) - 18.5)).toBeLessThan(1.5);
      expect((at(`fcl_graft3_${s}`)[0] - at(`popliteus2_${s}`)[0]) * k).toBeGreaterThan(4);
      for (let i = 2; i <= 8; i++) for (const b of ["femur", "tibia", "fibula"]) expect(insideMesh(geometry(`${b}_${s}`), at(`popliteus${i}_${s}`)), `${i} ${b} ${s}`).toBe(false);
    }
  });

  it("the tunnels run inside the bones and the femoral ones do not meet", () => {
    for (const s of SIDES) {
      for (const [bone, a, b] of [["femur", "fcl_socket", "fcl_socket_tip"], ["femur", "popliteus_socket", "popliteus_socket_tip"], ["fibula", "plc_fibula_in", "plc_fibula_out"], ["tibia", "plc_tibia_back", "plc_tibia_front"]] as const) {
        const [p, q] = [at(`${a}_${s}`), at(`${b}_${s}`)];
        for (const t of [0.35, 0.5, 0.65]) {
          const x = p.map((v, i) => v + (q[i] - v) * t) as Vec3;
          expect(insideMesh(geometry(`${bone}_${s}`), x)).toBe(true);
          expect(distanceToSurface(geometry(`${bone}_${s}`), x), `${a} ${s} ${t}`).toBeGreaterThan(bone === "fibula" ? 3.5 : 4.5);
        }
      }
      expect(distance(at(`fcl_socket_tip_${s}`), at(`popliteus_socket_tip_${s}`))).toBeGreaterThan(12);
    }
  });

  it("the tear opens the outer side by more than 10 mm (grade III) and moves the foot inwards", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], lateralKneeOpening(s, 11));
      const rim = `meniscus_lateral6_${s}`;
      expect(at(rim)[1] - g(rim)[1]).toBeGreaterThan(10);
      expect(at(rim)[1] - g(rim)[1]).toBeLessThan(15);
      expect((at(`medial_malleolus_${s}`)[0] - g(`medial_malleolus_${s}`)[0]) * (s === "L" ? 1 : -1)).toBeGreaterThan(40);
    }
  });
});
