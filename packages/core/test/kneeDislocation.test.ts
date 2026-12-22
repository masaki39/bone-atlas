import { describe, expect, it } from "vitest";
import { anteriorKneeDislocation, fractureAxes, moveFragment } from "../src/fracture";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("knee dislocation", () => {
  it("the shank moves in front of the femur and hyperextends", () => {
    for (const s of SIDES) {
      const spec = anteriorKneeDislocation(s, { forward: 34, up: 12, hyper: 6 }).find((x) => x.bone === `tibia_${s}`)!;
      const f = fractureAxes(atlas, spec)!;
      const moved = (id: string) => moveFragment(spec.fragments[0], f, at(`${id}_${s}`))[2] - at(`${id}_${s}`)[2];
      expect(moved("tibial_tuberosity")).toBeGreaterThan(30);
      expect(moved("medial_malleolus")).toBeGreaterThan(moved("tibial_tuberosity") + 20);
    }
  });

  it("the popliteal artery passes behind the knee without touching the bones", () => {
    for (const s of SIDES) {
      const bones = ["femur", "tibia"].map((b) => geometry(`${b}_${s}`));
      for (let i = 1; i <= 9; i++) {
        const p = at(`popliteal_artery${i}_${s}`);
        for (const b of bones) {
          expect(insideMesh(b, p)).toBe(false);
          expect(distanceToSurface(b, p)).toBeGreaterThan(4);
        }
      }
    }
  });

  it("the fixator pins pass through both cortices, 10 cm or more from the joint", () => {
    for (const s of SIDES) for (const bone of ["femur", "tibia"]) for (const i of [1, 2]) {
      const [a, b] = [at(`fixator_${bone}_pin${i}_${s}`), at(`fixator_${bone}_pin${i}_tip_${s}`)];
      const mesh = geometry(`${bone}_${s}`);
      expect(Math.abs(b[1] - at(`knee_center_${s}`)[1])).toBeGreaterThan(100);
      const inside = Array.from({ length: 101 }, (_, k) => a.map((v, j) => v + ((b[j] - v) * k) / 100) as Vec3).filter((p) => insideMesh(mesh, p));
      expect(inside.length * distance(a, b) / 100).toBeGreaterThan(15);
      expect(insideMesh(mesh, a)).toBe(false);
      expect(insideMesh(mesh, b)).toBe(false);
    }
  });
});
