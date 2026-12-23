import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, PROXIMAL_TIBIAL_PHYSIS, tibialTubercleFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const along = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec3;

describe("tibial tubercle avulsion fracture", () => {
  it("the tubercle and the patella go up together, so the tendon keeps its length", () => {
    for (const s of SIDES) {
      const broken = tibialTubercleFracture(s);
      const f = fractureAxes(atlas, broken[0])!;
      const p = posedLookup(atlas, {}, [], broken);
      const tubercle = `tibial_tuberosity_${s}`;
      const [a, b] = [at(tubercle), p(tubercle)].map((x) => toLocal(f, x));
      expect(b[1] - a[1]).toBeGreaterThan(7);
      expect(b[2] - a[2]).toBeGreaterThan(5);
      const [top, low] = [`patellar_tendon1_${s}`, `patellar_tendon5_${s}`];
      expect(Math.abs(distance(p(top), p(low)) / distance(at(top), at(low)) - 1), s).toBeLessThan(0.1);
      for (const id of [`ankle_center_${s}`, `fibular_head_${s}`]) expect(distance(p(id), at(id)), id).toBeCloseTo(0, 6);
      const back = posedLookup(atlas, {}, [], tibialTubercleFracture(s, 0));
      expect(distance(back(tubercle), at(tubercle))).toBeCloseTo(0, 6);
    }
  });

  it("each screw runs from the fragment into the back of the tibia without crossing the horizontal growth plate", () => {
    const { level, thickness } = PROXIMAL_TIBIAL_PHYSIS;
    for (const s of SIDES) {
      const spec = tibialTubercleFracture(s)[0];
      const f = fractureAxes(atlas, spec)!;
      const g = geometry(`tibia_${s}`);
      for (const i of [1, 2]) {
        const [entry, tip] = [at(`tibial_tubercle_screw${i}_${s}`), at(`tibial_tubercle_screw${i}_tip_${s}`)];
        expect(fragmentAt(spec, f, entry), `${s} ${i}`).toBe(0);
        expect(fragmentAt(spec, f, tip), `${s} ${i}`).not.toBe(0);
        for (const t of [0.05, 0.25, 0.5, 0.75, 1]) expect(insideMesh(g, along(entry, tip, t)), `${s} ${i} ${t}`).toBe(true);
        const u = [entry, tip].map((x) => toLocal(f, x)[1]);
        if (i === 1) expect(Math.min(...u) - 2.25).toBeGreaterThan(level);
        else expect(Math.max(...u) + 2.25).toBeLessThan(level - thickness);
      }
    }
  });
});
