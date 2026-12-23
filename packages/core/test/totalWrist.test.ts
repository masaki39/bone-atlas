import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fragmentAt, fractureAxes, limbAxes, totalWristCuts, TWA_CARPUS, TWA_RADIUS } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("total wrist arthroplasty", () => {
  it("leaves room for the components and keeps bone on both sides", () => {
    expect(TWA_RADIUS - TWA_CARPUS).toBeGreaterThan(15); // 部品の厚さ
    for (const s of ["L", "R"] as const) {
      const cuts = totalWristCuts(s);
      const f = limbAxes(atlas, `radius_${s}`)!;
      const removed = (bone: string, u: number) => {
        const spec = cuts.find((x) => x.bone === `${bone}_${s}`)!;
        return spec.fragments[fragmentAt(spec, fractureAxes(atlas, spec)!, fromLocal(f, [0, u, 0]))].removed ?? false;
      };
      expect([removed("radius", TWA_RADIUS + 2), removed("radius", TWA_RADIUS - 2)]).toEqual([false, true]);
      expect([removed("capitate", TWA_CARPUS + 2), removed("capitate", TWA_CARPUS - 2)]).toEqual([true, false]);
      for (const b of ["scaphoid", "lunate", "triquetrum"]) expect(removed(b, TWA_CARPUS - 2)).toBe(true);
      // 有頭骨は柱 (12 mm) が入るだけ残る
      const { positions: P } = geometry(`capitate_${s}`);
      const low = Math.min(...Array.from({ length: P.length / 3 }, (_, i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]] as Vec3).map((p) => p.reduce((sum, x, k) => sum + (x - f.origin[k]) * f.up[k], 0)));
      expect(TWA_CARPUS - low).toBeGreaterThan(12);
    }
  });
});
