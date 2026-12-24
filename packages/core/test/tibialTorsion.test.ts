import { describe, expect, it } from "vitest";
import { fracturedPoint, limbAxes, tibialTorsion } from "../src/fracture";
import { toLocal } from "../src/anatomy";
import type { Side } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("脛骨の外捻 (%s)", (side) => {
  const f = limbAxes(atlas, `tibia_${side}`)!;
  const home = (id: string) => atlas.landmark(`${id}_${side}`).position;
  const at = (m: Parameters<typeof tibialTorsion>[1], id: string) => fracturedPoint(tibialTorsion(side, m), atlas, atlas.landmark(`${id}_${side}`).bone, home(id));
  /** 内くるぶしから外くるぶしへの線が、横軸から外向きに回った角度 (度) */
  const angle = (m: Parameters<typeof tibialTorsion>[1]) => {
    const [a, b] = ["medial_malleolus", "lateral_malleolus"].map((x) => toLocal(f, at(m, x)));
    return (Math.atan2(a[2] - b[2], b[0] - a[0]) * 180) / Math.PI;
  };

  it("増やした分だけ足首が外を向き、骨切りで直した分だけ戻る", () => {
    const normal = angle({});
    expect(angle({ excess: 20 }) - normal).toBeCloseTo(20, 0);
    expect(angle({ excess: 20, correction: 15 }) - normal).toBeCloseTo(5, 0);
  });

  it("膝の関節面と脛骨粗面は動かない", () => {
    for (const id of ["tibial_plateau_lateral", "tibial_plateau_medial", "tibial_tuberosity", "fibular_head"])
      expect(distance(at({ excess: 20, correction: 20 }, id), home(id))).toBeLessThan(0.01);
  });
});
