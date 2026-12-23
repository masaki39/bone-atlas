import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fracturedPoint, limbAxes, PROXIMAL_TIBIAL_PHYSIS, proximalTibialValgus } from "../src/fracture";
import { MEASURES } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { SceneSpec } from "../src/scene";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const hka = (scene: SceneSpec) => MEASURES.find((m) => m.id === "HKA-L")!.compute(posedLookup(atlas, scene.pose ?? {}, scene.cuts, scene.fractures));

describe("Cozen fracture and guided growth", () => {
  it("opens the inner side and hinges on the outer cortex", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const spec = proximalTibialValgus(s, { opening: 8 });
      const gap = (l: number) => {
        const p = [-39.99, -40.01].map((u) => fracturedPoint(spec, atlas, `tibia_${s}`, f.origin.map((o, i) => o + f.left[i] * l + f.up[i] * u) as Vec3));
        return Math.hypot(...p[0].map((v, i) => v - p[1][i]));
      };
      expect(gap(-20)).toBeGreaterThan(5);
      expect(gap(24)).toBeLessThan(0.1);
    }
  });

  it("late valgus and its correction show in the leg axis", () => {
    const [a, b] = ["proximal-tibial-metaphyseal-fracture", "proximal-tibial-guided-growth"].map((id) => SCENARIO_BY_ID[id]);
    const change = hka(a.after) - hka(a.before);
    expect(change).toBeGreaterThan(10);
    expect(change).toBeLessThan(13);
    expect(hka(b.before)).toBeCloseTo(hka(a.after), 5);
    expect(hka(b.after)).toBeCloseTo(hka(a.before), 5);
  });

  it("the two screws lie in bone on either side of the growth plate, parallel in valgus and spread after correction", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const g = geometry(`tibia_${s}`);
      const spread = (valgus: number) => {
        const spec = proximalTibialValgus(s, { valgus });
        const [u1, u2] = [1, 2].map((i) => {
          const [p, q] = ["", "_tip"].map((t) => toLocal(f, fracturedPoint(spec, atlas, `tibia_${s}`, at(`guided_growth_screw${i}${t}_${s}`))));
          return (Math.atan2(q[1] - p[1], Math.abs(q[0] - p[0])) * 180) / Math.PI;
        });
        return u1 - u2;
      };
      expect(Math.abs(spread(12))).toBeLessThan(3);
      expect(spread(0)).toBeGreaterThan(8);
      for (const i of [1, 2]) {
        const [p, q] = ["", "_tip"].map((t) => at(`guided_growth_screw${i}${t}_${s}`));
        for (const t of [0.2, 0.6, 1]) {
          const x = p.map((v, j) => v + (q[j] - v) * t) as Vec3;
          expect(insideMesh(g, x), `${s} ${i} ${t}`).toBe(true);
          const u = toLocal(f, x)[1];
          if (i === 1) expect(u).toBeGreaterThan(PROXIMAL_TIBIAL_PHYSIS.level + 2.25);
          else expect(u).toBeLessThan(PROXIMAL_TIBIAL_PHYSIS.level - PROXIMAL_TIBIAL_PHYSIS.thickness - 2.25);
        }
      }
    }
  });
});
