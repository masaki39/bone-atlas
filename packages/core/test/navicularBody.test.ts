import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, navicularBodyFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("足の舟状骨の体部骨折", () => {
  it("プレートのスクリューは、砕けた中央の内側と外側の骨片に 2 本ずつ入り、骨の中に収まる", () => {
    for (const s of ["L", "R"] as const) {
      const spec = navicularBodyFracture(s, 0);
      const f = fractureAxes(atlas, spec)!;
      const parts = [1, 2, 4, 5].map((i) => {
        const [a, b] = [at(`navicular_plate${i}_${s}`), at(`navicular_plate${i}_tip_${s}`)];
        return [0.1, 0.5, 1].map((t) => {
          const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
          expect(insideMesh(geometry(`navicular_${s}`), p), `${s} ${i} ${t}`).toBe(true);
          return fragmentAt(spec, f, p);
        });
      });
      expect(parts).toEqual([[0, 0, 0], [0, 0, 0], [1, 1, 1], [1, 1, 1]]);
    }
  });
});
