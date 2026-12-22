import { describe, expect, it } from "vitest";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const points = (s: string) => Array.from({ length: 11 }, (_, i) => atlas.landmark(`achilles${i + 1}_${s}`));

describe("Achilles tendon", () => {
  it("runs down from the calf to the back of the calcaneus without entering bone", () => {
    for (const s of SIDES) {
      const p = points(s);
      p.slice(1).forEach((q, i) => expect(q.position[1]).toBeLessThan(p[i].position[1]));
      for (const q of p) for (const b of ["tibia", "fibula", "talus", "calcaneus"]) expect(insideMesh(geometry(`${b}_${s}`), q.position), `${q.id} ${b}`).toBe(false);
      for (const q of p.slice(9)) expect(distanceToSurface(geometry(`calcaneus_${s}`), q.position), q.id).toBeLessThan(3);
      // 筋腹と腱の厚みの分だけ、脛骨・腓骨から離れている
      for (const q of p.slice(0, 9)) for (const b of ["tibia", "fibula"]) expect(distanceToSurface(geometry(`${b}_${s}`), q.position), `${q.id} ${b}`).toBeGreaterThan((q.meta as { h: number }).h);
    }
  });

  it("is narrowest 2 to 6 cm above the insertion, about 16 mm wide", () => {
    for (const s of SIDES) {
      const p = points(s);
      const waist = p.reduce((a, b) => ((b.meta as { w: number }).w < (a.meta as { w: number }).w ? b : a));
      expect((waist.meta as { w: number }).w * 2).toBeCloseTo(16, 0);
      const above = waist.position[1] - p[9].position[1];
      expect(above).toBeGreaterThan(20);
      expect(above).toBeLessThan(60);
    }
  });
});
