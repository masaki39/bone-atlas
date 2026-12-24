import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, TALAR_PROCESS_SCREWS, talarProcessFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("距骨外側突起骨折", () => {
  it("外側突起の先だけが骨片になり、滑車と骨頭は残る", () => {
    for (const s of ["L", "R"] as const) {
      const spec = talarProcessFracture(s);
      const f = fractureAxes(atlas, spec)!;
      const part = (p: Vec3) => fragmentAt(spec, f, fromLocal(f, p));
      expect([[6, -4, 12], [2, -8, 16]].map((p) => part(p as Vec3))).toEqual([0, 0]);
      expect([[-14, 20, 9], [-1, 15, 15], [-20, 0, 38], [-12, -4, -5]].map((p) => part(p as Vec3))).toEqual([1, 1, 1, 1]);
    }
  });

  it("スクリューは突起から距骨体へ、骨の中を通る", () => {
    for (const s of ["L", "R"] as const) {
      const spec = talarProcessFracture(s, 0);
      const f = fractureAxes(atlas, spec)!;
      for (const [a, b] of Object.values(TALAR_PROCESS_SCREWS)) {
        const at = (t: number) => fromLocal(f, a.map((x, k) => x + (b[k] - x) * t) as Vec3);
        for (const t of [0.08, 0.3, 0.6, 0.8, 1]) expect(insideMesh(geometry(`talus_${s}`), at(t)), `${s} ${a[2]} ${t}`).toBe(true);
        expect(insideMesh(geometry(`talus_${s}`), at(-0.1)), `${s} ${a[2]} 外`).toBe(false);
        expect([0.05, 0.9].map((t) => fragmentAt(spec, f, at(t)))).toEqual([0, 1]);
      }
    }
  });
});
