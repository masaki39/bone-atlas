import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SCREWS = [["talonavicular_screw1", "navicular", "talus"], ["talonavicular_screw2", "navicular", "talus"], ["calcaneocuboid_screw", "calcaneus", "cuboid"]] as const;

describe.each(["L", "R"] as const)("triple arthrodesis screws (%s)", (side) => {
  const at = (id: string) => atlas.landmarks.get(`${id}_${side}`)!.position;
  const line = (name: string, sep = "_"): Vec3[] => {
    const [a, b] = [at(`${name}${sep}entry`), at(`${name}${sep}tip`)];
    return Array.from({ length: 21 }, (_, i) => a.map((x, k) => x + ((b[k] - x) * i) / 20) as Vec3);
  };

  it.each(SCREWS)("%s joins the two bones", (name, from, to) => {
    const [g, h] = [geometry(`${from}_${side}`), geometry(`${to}_${side}`)];
    const p = line(name);
    expect(distanceToSurface(g, p[0])).toBeLessThan(0.6);
    expect(insideMesh(h, p[20])).toBe(true);
    // 軸は、関節のすき間の近くを除いて、どちらかの骨の中にある
    expect(p.slice(2).filter((q) => !insideMesh(g, q) && !insideMesh(h, q)).length).toBeLessThanOrEqual(2);
    expect(p.filter((q) => insideMesh(g, q)).length).toBeGreaterThanOrEqual(3);
    expect(p.filter((q) => insideMesh(h, q)).length).toBeGreaterThanOrEqual(6);
  });

  it("keeps the screws apart from each other", () => {
    const all = ["subtalar_screw1", "subtalar_screw2", ...SCREWS.map(([n]) => n)].map((n) => line(n));
    for (let i = 0; i < all.length; i++)
      for (let j = Math.max(i + 1, 2); j < all.length; j++) expect(Math.min(...all[i].flatMap((p) => all[j].map((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))))).toBeGreaterThan(5.5);
  });
});
