import { describe, expect, it } from "vitest";
import { cmc45FractureDislocation, fractureAxes, fragmentAt } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;
const along = (a: Vec3, b: Vec3, t: number) => a.map((x, k) => x + (b[k] - x) * t) as Vec3;

describe("第4・第5手根中手関節の脱臼骨折", () => {
  it("スクリューは背側の骨片から入り、骨の中を通って体部に届く", () => {
    for (const s of ["L", "R"] as const) {
      const [hamate] = cmc45FractureDislocation(s);
      const f = fractureAxes(atlas, hamate)!;
      for (const i of [1, 2]) {
        const [a, b] = [at(`cmc45_screw${i}_${s}`), at(`cmc45_screw${i}_tip_${s}`)];
        expect([along(a, b, 0.05), b].map((p) => fragmentAt(hamate, f, p))).toEqual([0, 1]);
        for (const t of [0.1, 0.4, 0.7, 1]) expect(insideMesh(geometry(`hamate_${s}`), along(a, b, t)), `${s} ${i} ${t}`).toBe(true);
      }
    }
  });

  it("鋼線は第5・第4・第3中手骨を貫く", () => {
    for (const s of ["L", "R"] as const) {
      const [a, b] = [at(`cmc45_wire1_${s}`), at(`cmc45_wire1_tip_${s}`)];
      for (const m of [5, 4, 3]) {
        const g = geometry(`metacarpal${m}_${s}`);
        const n = Array.from({ length: 60 }, (_, i) => insideMesh(g, along(a, b, i / 59))).filter(Boolean).length;
        expect(n, `${s} ${m}`).toBeGreaterThan(6);
      }
    }
  });
});
