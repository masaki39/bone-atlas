import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("hindfoot nail (%s)", (side) => {
  const at = (id: string) => atlas.landmarks.get(`hindfoot_nail_${id}_${side}`)!.position;
  const line = (a: Vec3, b: Vec3, n = 40): Vec3[] => Array.from({ length: n + 1 }, (_, i) => a.map((x, k) => x + ((b[k] - x) * i) / n) as Vec3);
  const nail = line(at("entry"), at("top"));

  it("passes through the calcaneus, talus and tibia in turn", () => {
    const hit = (["calcaneus", "talus", "tibia"] as const).map((b) => {
      const g = geometry(`${b}_${side}`);
      return nail.flatMap((p, i) => (insideMesh(g, p) ? [i] : []));
    });
    for (const h of hit) expect(h.length).toBeGreaterThanOrEqual(3);
    expect(Math.max(...hit[0])).toBeLessThan(Math.min(...hit[1]) + 1);
    expect(Math.max(...hit[1])).toBeLessThan(Math.min(...hit[2]) + 1);
  });

  it("keeps clear of the tibial cortex", () => {
    const tibia = geometry(`tibia_${side}`);
    for (const p of nail.slice(20)) {
      expect(insideMesh(tibia, p)).toBe(true);
      expect(distanceToSurface(tibia, p)).toBeGreaterThan(6.5);
    }
  });

  it.each([["calcaneal", "calcaneus"], ["talar", "talus"], ["tibial1", "tibia"], ["tibial2", "tibia"]])("the %s screw crosses the nail inside its bone", (lock, bone) => {
    const screw = line(at(`${lock}_entry`), at(`${lock}_tip`));
    expect(Math.min(...screw.flatMap((p) => nail.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))))).toBeLessThan(3.5);
    const g = geometry(`${bone}_${side}`);
    expect(screw.slice(2, -2).every((p) => insideMesh(g, p))).toBe(true);
  });
});
