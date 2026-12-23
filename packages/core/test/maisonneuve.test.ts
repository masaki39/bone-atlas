import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fragmentAt, limbAxes, maisonneuveFracture, SYNDESMOTIC_SCREWS } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("Maisonneuve fracture (%s)", (side) => {
  const f = limbAxes(atlas, `fibula_${side}`)!;
  const specs = maisonneuveFracture(side, { external: 9, opening: 7, shortening: 4, step: 5 });
  const fibula = specs.find((s) => s.bone === `fibula_${side}`)!;
  const pos = (id: string) => atlas.landmarks.get(`${id}_${side}`)!.position;

  it("breaks the fibula near the knee and the medial malleolus at the ankle", () => {
    expect(fragmentAt(fibula, f, pos("fibular_head"))).toBe(0);
    expect(fragmentAt(fibula, f, pos("lateral_malleolus"))).toBe(1);
    const g = geometry(`fibula_${side}`).positions;
    for (let i = 0; i < g.length; i += 3) {
      const p: Vec3 = [g[i], g[i + 1], g[i + 2]];
      const u = (p[1] - f.origin[1]) / f.up[1];
      if (u < -120) expect(fragmentAt(fibula, f, p)).toBe(1);
    }
    expect(fragmentAt(specs[0], limbAxes(atlas, `tibia_${side}`)!, pos("medial_malleolus"))).toBe(0);
  });

  it.each([1, 2] as const)("syndesmotic screw %i runs from the fibula into the middle of the tibia", (index) => {
    const [entry, tip] = SYNDESMOTIC_SCREWS[index];
    const at = (t: number) => fromLocal(f, entry.map((v, i) => v + (tip[i] - v) * t) as Vec3) as Vec3;
    expect(insideMesh(geometry(`fibula_${side}`), at(0.2))).toBe(true);
    for (const t of [0.75, 0.9, 1]) expect(insideMesh(geometry(`tibia_${side}`), at(t))).toBe(true);
    expect(insideMesh(geometry(`fibula_${side}`), at(-0.12))).toBe(false);
  });
});
