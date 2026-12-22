import { describe, expect, it } from "vitest";
import { fracturedPoint, patellaAlta } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("patellar tendon", () => {
  it("runs in front of the bones from the patella to the tibial tuberosity", () => {
    for (const s of SIDES) {
      const p = Array.from({ length: 6 }, (_, i) => at(`patellar_tendon${i + 1}_${s}`));
      const q = Array.from({ length: 6 }, (_, i) => at(`quadriceps${i + 1}_${s}`));
      for (const x of [...p, ...q]) for (const b of ["patella", "tibia", "femur"]) expect(insideMesh(geometry(`${b}_${s}`), x)).toBe(false);
      expect(distanceToSurface(geometry(`patella_${s}`), p[0])).toBeLessThan(3);
      expect(distanceToSurface(geometry(`tibia_${s}`), p[5])).toBeLessThan(3);
      const tuberosity = at(`tibial_tuberosity_${s}`)[1];
      expect(p[3][1]).toBeGreaterThan(tuberosity);
      expect(p[5][1]).toBeLessThan(tuberosity);
    }
  });

  it("the tunnels run up inside the patella", () => {
    for (const s of SIDES) for (const i of [1, 2]) {
      const [a, b] = [at(`patellar_tunnel${i}_${s}`), at(`patellar_tunnel${i}_tip_${s}`)];
      expect(b[1] - a[1]).toBeGreaterThan(25);
      for (const t of [0.2, 0.5, 0.8]) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        expect(insideMesh(geometry(`patella_${s}`), p)).toBe(true);
        expect(distanceToSurface(geometry(`patella_${s}`), p), `${s} ${i} ${t}`).toBeGreaterThan(1.25);
      }
    }
  });

  it("the knots lie on the front of the patella, one near each pole", () => {
    for (const s of SIDES) {
      const [high, low, center] = [`patellar_knot_${s}`, `patellar_knot_low_${s}`, `patella_center_${s}`].map(at);
      for (const p of [high, low]) expect(distanceToSurface(geometry(`patella_${s}`), p)).toBeLessThan(0.5);
      expect(high[1]).toBeGreaterThan(center[1]);
      expect(low[1]).toBeLessThan(center[1]);
    }
  });

  it.each([
    ["high", { up: 28, forward: 6, tilt: 6 }],
    ["low", { up: -4, forward: 1 }],
  ])("the %s patella stays clear of the femur", (_, move) => {
    for (const s of SIDES) {
      const specs = [patellaAlta(s, move)];
      const pos = geometry(`patella_${s}`).positions;
      const femur = geometry(`femur_${s}`);
      for (let i = 0; i < pos.length; i += 15) {
        const p = fracturedPoint(specs, atlas, `patella_${s}`, [pos[i], pos[i + 1], pos[i + 2]]);
        expect(insideMesh(femur, p)).toBe(false);
      }
    }
  });
});
