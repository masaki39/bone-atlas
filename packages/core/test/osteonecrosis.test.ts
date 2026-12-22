import { describe, expect, it } from "vitest";
import { femoralHeadNecrosis, fractureAxes, fragmentAt } from "../src/fracture";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("femoral head osteonecrosis", () => {
  it("takes the top of the head but not the greater trochanter", () => {
    for (const s of ["L", "R"] as const) {
      const spec = femoralHeadNecrosis(s, { collapse: 4 });
      const f = fractureAxes(atlas, spec)!;
      const head = at(`femoral_head_center_${s}`);
      expect(fragmentAt(spec, f, [head[0], head[1] + 20, head[2]])).toBe(0);
      expect(fragmentAt(spec, f, head)).toBe(2);
      expect(fragmentAt(spec, f, at(`greater_trochanter_${s}`))).toBe(2);
    }
  });

  it("the drill channels stay in the bone, end in the dead area, and start above the lesser trochanter", () => {
    for (const s of ["L", "R"] as const) {
      const spec = femoralHeadNecrosis(s);
      const f = fractureAxes(atlas, spec)!;
      const mesh = geometry(`femur_${s}`);
      for (const i of [1, 2, 3]) {
        const [p, tip] = [at(`core_drill${i}_${s}`), at(`core_drill${i}_tip_${s}`)];
        expect(p[1]).toBeGreaterThan(at(`lesser_trochanter_${s}`)[1]);
        expect(fragmentAt(spec, f, tip)).toBe(0);
        const n = Math.floor(distance(p, tip) / 4);
        for (let k = 1; k <= n; k++) {
          const q = p.map((v, j) => v + ((tip[j] - v) * k) / n) as Vec3;
          expect(insideMesh(mesh, q)).toBe(true);
          // 入口は骨の面に斜めなので、はじめの 8 mm は除く
          if (k > 2) expect(distanceToSurface(mesh, q)).toBeGreaterThan(3);
        }
      }
    }
  });
});
