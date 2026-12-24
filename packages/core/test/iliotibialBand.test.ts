import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { fracturedPoint, kneeFlexion, limbAxes } from "../src/fracture";
import { ILIOTIBIAL_BAND } from "../src/flexors";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

/** 高さ u での前後の位置 */
const depth = (key: keyof typeof ILIOTIBIAL_BAND, u: number) => ILIOTIBIAL_BAND[key].find((p) => p.at[1] === u)!;

describe.each(["L", "R"] as Side[])("腸脛靱帯 (%s)", (side) => {
  const f = limbAxes(atlas, `tibia_${side}`)!;

  it.each(["straight", "bent"] as const)("%s は大腿骨を貫かない", (key) => {
    const points = ILIOTIBIAL_BAND[key];
    for (let i = 0; i + 1 < points.length; i++) for (const t of [0, 0.5, 1]) for (const edge of [-0.8, 0, 0.8]) {
      const p = points[i].at.map((x, k) => x + (points[i + 1].at[k] - x) * t) as Local;
      p[2] += edge * points[i].w;
      expect(insideMesh(geometry(`femur_${side}`), fromLocal(f, p)), `${i} ${t} ${edge}`).toBe(false);
    }
  });

  it("下の端は、伸ばしても曲げても脛骨の同じ所 (Gerdy 結節) に着く", () => {
    const [straight, bent] = (["straight", "bent"] as const).map((k) => fromLocal(f, ILIOTIBIAL_BAND[k].at(-1)!.at));
    const moved = fracturedPoint(kneeFlexion(side, 30), atlas, `tibia_${side}`, straight);
    expect(Math.hypot(...moved.map((v, i) => v - bent[i]))).toBeLessThan(4);
  });
});

it("伸ばすと外側上顆 (a = -5) の前にあり、30° 曲げるとその上に乗る", () => {
  const [straight, bent] = [depth("straight", 33), depth("bent", 33)];
  expect(straight.at[2] - straight.w).toBeGreaterThan(-5);
  expect(Math.abs(bent.at[2] + 5)).toBeLessThan(bent.w / 2);
});
