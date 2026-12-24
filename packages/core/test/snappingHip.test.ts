import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { fracturedPoint, limbAxes, traumaticHipDislocation } from "../src/fracture";
import { SNAP_FLEXION, SNAPPING_BAND, snapped } from "../src/flexors";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("弾発股の腸脛靱帯 (%s)", (side) => {
  const f = limbAxes(atlas, `hip_${side}`)!;

  it("曲げた位置の計算が、大腿骨の動きと合う", () => {
    const p: Local = [60, -28, -5];
    const moved = fracturedPoint([traumaticHipDislocation(side, { flexion: SNAP_FLEXION })], atlas, `femur_${side}`, fromLocal(f, p));
    fromLocal(f, snapped(p)).forEach((v, i) => expect(moved[i]).toBeCloseTo(v, 3));
  });

  it.each(Object.keys(SNAPPING_BAND) as (keyof typeof SNAPPING_BAND)[])("%s は骨を貫かない", (key) => {
    const points = SNAPPING_BAND[key];
    const r = (-SNAP_FLEXION * Math.PI) / 180;
    // 曲げた位置の点を、曲げる前の大腿骨の座標へ戻して比べる
    const back = ([l, u, a]: Local): Local => (key === "behind" ? [l, u, a] : [l, u * Math.cos(r) + a * Math.sin(r), a * Math.cos(r) - u * Math.sin(r)]);
    for (let i = 0; i + 1 < points.length; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const p = points[i].at.map((x, k) => x + (points[i + 1].at[k] - x) * t) as Local;
      expect(insideMesh(geometry(`hip_${side}`), fromLocal(f, p)), `hip ${i} ${t}`).toBe(false);
      expect(insideMesh(geometry(`femur_${side}`), fromLocal(f, back(p))), `femur ${i} ${t}`).toBe(false);
    }
  });
});

it("伸ばすと大転子のうしろ、曲げると前にある", () => {
  const trochanter: Local = [60, -28, -5];
  expect(SNAPPING_BAND.behind[4].at[2]).toBeLessThan(trochanter[2] - 15);
  expect(SNAPPING_BAND.front[4].at[2]).toBeGreaterThan(snapped(trochanter)[2] + 15);
});
