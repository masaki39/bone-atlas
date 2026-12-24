import { describe, expect, it } from "vitest";
import { cuboidNutcracker, fractureAxes, fragmentAt } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("立方骨の圧迫骨折", () => {
  it("つぶれると足の外側が短くなり、内側はほとんど変わらない", () => {
    for (const s of ["L", "R"] as const) {
      const g = posedLookup(atlas, {}, [], cuboidNutcracker(s));
      const heel = at(`calcaneal_tuberosity_${s}`);
      const change = (id: string) => distance(g(id), heel) - distance(at(id), heel);
      expect(change(`metatarsal5_tuberosity_${s}`)).toBeLessThan(-2.5);
      expect(change(`metatarsal1_base_${s}`)).toBeGreaterThan(-1);
    }
  });

  it("スクリューは移植した骨の近位と遠位に 2 本ずつ入り、骨の中に収まる", () => {
    for (const s of ["L", "R"] as const) {
      const cuboid = cuboidNutcracker(s, { collapse: 0, stage: "graft" }).find((x) => x.bone === `cuboid_${s}`)!;
      const f = fractureAxes(atlas, cuboid)!;
      const parts = [1, 2, 4, 5].map((i) => {
        const [a, b] = [at(`cuboid_plate${i}_${s}`), at(`cuboid_plate${i}_tip_${s}`)];
        return [0.1, 0.5, 1].map((t) => {
          const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
          expect(insideMesh(geometry(`cuboid_${s}`), p), `${s} ${i} ${t}`).toBe(true);
          return fragmentAt(cuboid, f, p);
        });
      });
      expect(parts).toEqual([[0, 0, 0], [0, 0, 0], [1, 1, 1], [1, 1, 1]]);
    }
  });
});
