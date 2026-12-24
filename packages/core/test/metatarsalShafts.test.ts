import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, METATARSAL_WIRES, metatarsalShaftFractures } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("中足骨の骨幹部骨折", () => {
  it("骨頭が底側へ 4 mm 以上下がり、根元と第1・第5中足骨は動かない", () => {
    for (const s of ["L", "R"] as const) {
      const g = posedLookup(atlas, {}, [], metatarsalShaftFractures(s));
      const move = (id: string) => g(id).map((x, k) => x - atlas.landmark(id).position[k]);
      expect(move(`metatarsal2_head_${s}`)[1]).toBeLessThan(-4);
      for (const id of ["metatarsal2_base", "metatarsal1_head", "metatarsal5_head"]) for (const x of move(`${id}_${s}`)) expect(x).toBeCloseTo(0);
    }
  });

  it("鋼線は根元から骨折を越えて骨頭まで、骨の中を通る", () => {
    for (const s of ["L", "R"] as const) {
      const specs = metatarsalShaftFractures(s, 0);
      for (const ray of [2, 3, 4] as const) {
        const spec = specs.find((x) => x.bone === `metatarsal${ray}_${s}`)!;
        const f = fractureAxes(atlas, spec)!;
        const pts = METATARSAL_WIRES[ray];
        expect(insideMesh(geometry(spec.bone), fromLocal(f, pts[0])), `${s} ${ray} 外`).toBe(false);
        for (let i = 1; i + 1 < pts.length; i++) for (const t of [0.1, 0.5, 1]) {
          const p = pts[i].map((x, k) => x + (pts[i + 1][k] - x) * t) as Vec3;
          expect(insideMesh(geometry(spec.bone), fromLocal(f, p)), `${s} ${ray} ${i} ${t}`).toBe(true);
        }
        expect([pts[2], pts[5]].map((p) => fragmentAt(spec, f, fromLocal(f, p)))).toEqual([1, 0]);
      }
    }
  });
});
