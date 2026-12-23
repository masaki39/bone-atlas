import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { DRUJ_CUTS, DRUJ_SCREWS, drujArthritis, fragmentAt, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("distal radioulnar joint surgery (%s)", (side) => {
  const f = limbAxes(atlas, `ulna_${side}`)!;
  const [ulna, radius] = [geometry(`ulna_${side}`), geometry(`radius_${side}`)];
  const inside = (g: typeof ulna, p: readonly number[]) => insideMesh(g, fromLocal(f, p as Local) as Vec3);
  const at = (id: string) => atlas.landmarks.get(`${id}_${side}`)!.position;

  it("keeps the ulnar head and removes 10 mm above it", () => {
    const [, spec] = drujArthritis(side, { cut: "fusion" });
    expect(fragmentAt(spec, f, at("ulnar_head"))).toBe(0);
    expect(fragmentAt(spec, f, at("ulnar_styloid"))).toBe(0);
    expect(spec.fragments.map((x) => !!x.removed)).toEqual([false, true, false]);
    expect(DRUJ_CUTS.shaft - DRUJ_CUTS.head).toBe(10);
  });

  it("removes the whole head in the Darrach procedure", () => {
    const [, spec] = drujArthritis(side, { cut: "resection" });
    expect(spec.fragments[fragmentAt(spec, f, at("ulnar_head"))].removed).toBe(true);
  });

  it("brings the head against the radius without a large overlap", () => {
    const [, spec] = drujArthritis(side, { cut: "fusion", closed: true });
    const shift = spec.fragments[0].shift![0];
    let overlap = 0;
    let head = 0;
    for (let l = -33; l < -10; l++)
      for (let u = -43; u < -28; u += 2)
        for (let a = -2; a < 16; a++)
          if (inside(ulna, [l, u, a])) {
            head++;
            if (inside(radius, [l + shift, u, a])) overlap++;
          }
    expect(overlap / head).toBeLessThan(0.04);
  });

  it.each([1, 2] as const)("screw %i runs from the ulna into the radius", (index) => {
    const [a, b] = DRUJ_SCREWS[index];
    const line = Array.from({ length: 31 }, (_, i) => a.map((x, k) => x + ((b[k] - x) * i) / 30));
    expect(line.slice(1, 10).filter((p) => inside(ulna, p)).length).toBeGreaterThanOrEqual(7);
    expect(line.slice(18).every((p) => inside(radius, p))).toBe(true);
  });
});
