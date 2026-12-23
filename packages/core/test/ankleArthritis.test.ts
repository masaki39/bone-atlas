import { describe, expect, it } from "vitest";
import { ankleArthritis, fragmentAt, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const SCREWS = ["medial", "lateral", "posterior"] as const;
const at = (id: string) => atlas.landmark(id).position;
const between = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec3;

describe("ankle osteoarthritis", () => {
  it("each fusion screw runs from the tibia into the talus", () => {
    for (const s of SIDES) {
      const up = limbAxes(atlas, `tibia_${s}`)!.up;
      // 固定術では軟骨を取って距骨が 3 mm 上がる
      const lowered = (p: Vec3) => p.map((v, i) => v - up[i] * 3) as Vec3;
      for (const n of SCREWS) {
        const [a, b] = [at(`ankle_fusion_${n}_entry_${s}`), at(`ankle_fusion_${n}_tip_${s}`)];
        expect(distance(a, b)).toBeGreaterThan(25);
        expect(distance(a, b)).toBeLessThan(75);
        expect(insideMesh(geometry(`tibia_${s}`), between(a, b, 0.15)), `${n} ${s}`).toBe(true);
        for (const t of [0.85, 0.95]) expect(insideMesh(geometry(`talus_${s}`), lowered(between(a, b, t))), `${n} ${s} ${t}`).toBe(true);
        expect(atlas.landmark(`ankle_fusion_${n}_tip_${s}`).meta?.clearance).toBeGreaterThan(3.25);
      }
    }
  });

  it("the fusion screws do not touch one another", () => {
    for (const s of SIDES) {
      const lines = SCREWS.map((n) => Array.from({ length: 41 }, (_, i) => between(at(`ankle_fusion_${n}_entry_${s}`), at(`ankle_fusion_${n}_tip_${s}`), i / 40)));
      for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) expect(Math.min(...lines[i].flatMap((p) => lines[j].map((q) => distance(p, q)))), `${s} ${i}${j}`).toBeGreaterThan(6.5);
    }
  });

  it("the cuts for the replacement remove both joint surfaces and keep the malleoli", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const specs = ankleArthritis(s, { resected: true });
      const [tibia, talus] = ["tibia", "talus"].map((b) => specs.find((x) => x.bone === `${b}_${s}`)!);
      expect(specs.some((x) => x.bone === `fibula_${s}`)).toBe(false);
      expect(tibia.fragments[fragmentAt(tibia, f, at(`ankle_wear_plafond_${s}`))].removed).toBe(true);
      expect(tibia.fragments[fragmentAt(tibia, f, at(`medial_malleolus_${s}`))].removed).toBeFalsy();
      expect(talus.fragments[fragmentAt(talus, f, at(`ankle_wear_dome_${s}`))].removed).toBe(true);
      expect(talus.fragments[fragmentAt(talus, f, at(`talar_medial_screw_tip_${s}`))].removed).toBeFalsy();
    }
  });
});
