import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fragmentAt, limbAxes, OLECRANON_STRESS_SCREWS, olecranonStressFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const f = limbAxes(atlas, "elbow_L")!;
const ulna = geometry("ulna_L");
const at = ([a, b]: [Vec3, Vec3], t: number) => a.map((x, i) => x + (b[i]! - x) * t) as Vec3;

describe("olecranon stress fracture", () => {
  it("keeps both screws inside the ulna", () => {
    for (const [entry, tip] of Object.values(OLECRANON_STRESS_SCREWS)) {
      for (let t = 0; t <= 1; t += 0.05) {
        for (const [dl, da] of [[0, 0], [1.75, 0], [-1.75, 0], [0, 1.75], [0, -1.75]] as const) {
          const [l, u, a] = at([entry, tip], t);
          expect(insideMesh(ulna, fromLocal(f, [l + dl, u, a + da])), `${entry} t=${t.toFixed(2)} ${dl},${da}`).toBe(true);
        }
      }
    }
  });

  it("crosses the fracture line with both screws", () => {
    const spec = olecranonStressFracture("L");
    for (const s of Object.values(OLECRANON_STRESS_SCREWS)) {
      const hits = Array.from({ length: 201 }, (_, i) => fragmentAt(spec, f, fromLocal(f, at(s, i / 200))));
      expect(hits.some((h) => h === 0)).toBe(true);
      expect(hits[0]).not.toBe(0);
      expect(hits.at(-1)).not.toBe(0);
    }
  });
});
