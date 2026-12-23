import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { bendPoint, congenitalTibialPseudarthrosis, CPT, fracturedPoint, limbAxes } from "../src/fracture";
import type { Side, Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("先天性脛骨偽関節 (%s)", (side) => {
  const f = limbAxes(atlas, `tibia_${side}`)!;
  const ankle = atlas.landmark(`ankle_center_${side}`).position;
  const moved = (m: Parameters<typeof congenitalTibialPseudarthrosis>[1]) => toLocal(f, fracturedPoint(congenitalTibialPseudarthrosis(side, m), atlas, `tibia_${side}`, ankle));

  it("骨幹は偽関節の所で細く、離れた所では変わらない", () => {
    const [tibia] = congenitalTibialPseudarthrosis(side);
    const width = (u: number) => {
      const [p, q] = [-10, 10].map((l) => bendPoint(tibia, f, fromLocal(f, [CPT.tibia[0] + l, u, CPT.tibia[2]] as Vec3)));
      return distance(p, q);
    };
    expect(width(CPT.level)).toBeCloseTo(20 * 0.28, 3);
    expect(width(CPT.level + CPT.half + 1)).toBeCloseTo(20, 3);
  });

  it("足首は内側うしろへ寄り (前外側に凸)、手術でまっすぐに戻って切った分だけ短くなる", () => {
    const home = toLocal(f, ankle);
    const bowed = moved({ angle: 14 });
    expect(bowed[0]).toBeLessThan(home[0] - 15);
    expect(bowed[2]).toBeLessThan(home[2] - 15);
    const fixed = moved({ resected: true, closed: 16 });
    expect(fixed[0]).toBeCloseTo(home[0], 3);
    expect(fixed[1] - home[1]).toBeCloseTo(16, 3);
  });
});
