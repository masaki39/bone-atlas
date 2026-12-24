import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, PCL_CHIP_SCREW, pclAvulsionFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("後十字靱帯付着部の裂離骨折 (%s)", (side) => {
  const specs = pclAvulsionFracture(side);
  const f = fractureAxes(atlas, specs[0])!;
  it("後十字靱帯の付着部だけが骨片に入り、上へ動く。前十字靱帯の付着部は脛骨に残る", () => {
    const g = posedLookup(atlas, {}, [], specs);
    const p = (id: string) => atlas.landmark(`${id}_${side}`).position;
    expect(fragmentAt(specs[0], f, p("pcl_tibia"))).toBe(0);
    expect(g(`pcl_tibia_${side}`)[1] - p("pcl_tibia")[1]).toBeGreaterThan(3);
    for (const id of ["acl_tibia", "tibial_tuberosity"]) {
      expect(fragmentAt(specs[0], f, p(id))).toBe(1);
      expect(g(`${id}_${side}`)[2] - p(id)[2]).toBeCloseTo(-3, 0);
    }
  });
  it("スクリューは骨片から入り、先は脛骨の中に収まる", () => {
    const m = geometry(`tibia_${side}`);
    const at = (t: number) => fromLocal(f, PCL_CHIP_SCREW[0].map((v, i) => v + (PCL_CHIP_SCREW[1][i] - v) * t) as [number, number, number]);
    expect(fragmentAt(specs[0], f, at(0.05))).toBe(0);
    expect(fragmentAt(specs[0], f, at(0.5))).toBe(1);
    for (const t of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) expect(insideMesh(m, at(t)), String(t)).toBe(true);
  });
});
