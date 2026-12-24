import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { CALCANEAL_PROCESS_SCREWS, calcanealProcessFracture, fractureAxes, fragmentAt } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("踵骨前方突起骨折", () => {
  it("突起の頂点が上へ離れ、載距突起・後距踵関節面・結節は残る", () => {
    for (const s of ["L", "R"] as const) {
      const spec = calcanealProcessFracture(s);
      const g = posedLookup(atlas, {}, [], [spec]);
      const up = (id: string) => g(id)[1] - atlas.landmark(id).position[1];
      expect(up(`calcaneal_ant_process_${s}`)).toBeGreaterThan(2);
      for (const id of ["calcaneal_facet", "calcaneal_tuberosity"]) expect(up(`${id}_${s}`)).toBeCloseTo(0);
      const f = fractureAxes(atlas, spec)!;
      expect(([[-28, -7, 19], [-20, -5, 20], [-10, -14, 25]] as Vec3[]).map((p) => fragmentAt(spec, f, fromLocal(f, p)))).toEqual([1, 1, 1]);
    }
  });

  it("スクリューは突起から踵骨の足底側へ、骨の中を通る", () => {
    for (const s of ["L", "R"] as const) {
      const spec = calcanealProcessFracture(s, 0);
      const f = fractureAxes(atlas, spec)!;
      for (const [a, b] of Object.values(CALCANEAL_PROCESS_SCREWS)) {
        const at = (t: number) => fromLocal(f, a.map((x, k) => x + (b[k] - x) * t) as Vec3);
        for (const t of [0.08, 0.3, 0.6, 0.8, 1]) expect(insideMesh(geometry(`calcaneus_${s}`), at(t)), `${s} ${a[0]} ${t}`).toBe(true);
        expect(insideMesh(geometry(`calcaneus_${s}`), at(-0.1)), `${s} ${a[0]} 外`).toBe(false);
        expect([0.05, 0.9].map((t) => fragmentAt(spec, f, at(t)))).toEqual([0, 1]);
      }
    }
  });
});
