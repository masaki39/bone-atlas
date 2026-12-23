import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, PROXIMAL_TIBIAL_PHYSIS, proximalTibialPhysealFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;
const along = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec3;

describe("proximal tibial physeal fracture", () => {
  it("the epiphysis and tubercle stay, and the shaft, fibula and foot go back together", () => {
    for (const s of ["L", "R"] as const) {
      const broken = proximalTibialPhysealFracture(s, { posterior: 13, hyper: 9 });
      const f = fractureAxes(atlas, broken[0])!;
      const p = posedLookup(atlas, {}, [], broken);
      for (const id of ["tibial_tuberosity", "tibial_plateau_medial", "tibial_plateau_lateral"]) expect(distance(p(`${id}_${s}`), at(`${id}_${s}`)), id).toBeCloseTo(0, 6);
      const head = `fibular_head_${s}`;
      expect(toLocal(f, p(head))[2] - toLocal(f, at(head))[2]).toBeLessThan(-8);
      const ankle = `ankle_center_${s}`;
      expect(toLocal(f, p(ankle))[2] - toLocal(f, at(ankle))[2]).toBeGreaterThan(20); // 過伸展: 足は前へ
      expect(distance(p(head), p(ankle))).toBeCloseTo(distance(at(head), at(ankle)), 4);
    }
  });

  it("the wires run from the shaft into the epiphysis inside the bone, apart at the growth plate", () => {
    const { level } = PROXIMAL_TIBIAL_PHYSIS;
    for (const s of ["L", "R"] as const) {
      const spec = proximalTibialPhysealFracture(s)[0];
      const f = fractureAxes(atlas, spec)!;
      const g = geometry(`tibia_${s}`);
      const crossing = [1, 2].map((i) => {
        const [entry, tip] = [at(`tibial_physis_pin${i}_${s}`), at(`tibial_physis_pin${i}_tip_${s}`)];
        expect(fragmentAt(spec, f, entry), `${s} ${i}`).toBe(2);
        expect(fragmentAt(spec, f, tip), `${s} ${i}`).toBe(0);
        for (const t of [0.05, 0.25, 0.5, 0.75, 1]) expect(insideMesh(g, along(entry, tip, t)), `${s} ${i} ${t}`).toBe(true);
        expect(distanceToSurface(g, tip)).toBeGreaterThan(3);
        const [a, b] = [entry, tip].map((x) => toLocal(f, x));
        return along(a, b, (level - a[1]) / (b[1] - a[1]))[0];
      });
      expect(crossing[0] - crossing[1], s).toBeGreaterThan(25);
    }
  });
});
