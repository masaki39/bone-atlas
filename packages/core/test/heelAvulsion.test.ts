import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, HEEL_AVULSION_SCREWS, heelAvulsionFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("踵骨結節の裂離骨折", () => {
  it("アキレス腱の付着部が骨片と一緒に引き上げられ、踵骨の前の部分は動かない", () => {
    for (const s of ["L", "R"] as const) {
      const g = posedLookup(atlas, {}, [], [heelAvulsionFracture(s)]);
      const up = (id: string) => g(id)[1] - atlas.landmark(id).position[1];
      expect(up(`achilles10_${s}`)).toBeGreaterThan(6);
      expect(up(`achilles11_${s}`)).toBeGreaterThan(6);
      expect(up(`calcaneal_facet_${s}`)).toBeCloseTo(0);
      expect(up(`calcaneal_ant_process_${s}`)).toBeCloseTo(0);
    }
  });

  it("スクリューは骨片から踵骨の体部へ、骨の中を通る", () => {
    for (const s of ["L", "R"] as const) {
      const spec = heelAvulsionFracture(s, 0);
      const f = fractureAxes(atlas, spec)!;
      for (const [a, b] of Object.values(HEEL_AVULSION_SCREWS)) {
        const at = (t: number) => fromLocal(f, a.map((x, k) => x + (b[k] - x) * t) as Vec3);
        for (const t of [0.08, 0.3, 0.6, 0.8, 1]) expect(insideMesh(geometry(`calcaneus_${s}`), at(t)), `${s} ${a[0]} ${t}`).toBe(true);
        expect(insideMesh(geometry(`calcaneus_${s}`), at(-0.15)), `${s} ${a[0]} 外`).toBe(false);
        expect([0.05, 0.9].map((t) => fragmentAt(spec, f, at(t)))).toEqual([0, 1]);
      }
    }
  });
});
