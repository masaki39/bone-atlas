import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fracturedPoint, fractureAxes, fragmentAt, shoulderOsteoarthritis, TSA } from "../src/fracture";
import { distance, dot, normalize, sub } from "../src/vec";
import { atlas } from "./helpers";

describe("shoulder osteoarthritis and anatomic arthroplasty", () => {
  for (const s of ["L", "R"] as const) {
    const lm = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const move = (m: Parameters<typeof shoulderOsteoarthritis>[1], p = lm("humeral_head_center")) => fracturedPoint([shoulderOsteoarthritis(s, m)], atlas, `humerus_${s}`, p);

    it(`${s}: 骨頭が関節窩に近づき、骨棘は骨頭の下だけに伸びる`, () => {
      expect(distance(move({ worn: 1 }), lm("glenoid_center"))).toBeLessThan(distance(lm("humeral_head_center"), lm("glenoid_center")));
      const f = fractureAxes(atlas, shoulderOsteoarthritis(s))!;
      const under = fromLocal(f, [-9, -20, 0]);
      expect(distance(move({ spur: 1 }, under), under)).toBeCloseTo(8, 1);
      for (const id of ["greater_tuberosity", "humeral_head_apex", "humeral_shaft_dist"]) expect(distance(move({ spur: 1 }, lm(id)), lm(id))).toBeLessThan(1e-6);
    });

    it(`${s}: 骨頭だけを切り、部品を入れると骨頭が受け皿に接する`, () => {
      const spec = shoulderOsteoarthritis(s, { cut: true, reduced: true });
      const f = fractureAxes(atlas, spec)!;
      expect(fragmentAt(spec, f, lm("humeral_head_apex"))).toBe(0);
      for (const id of ["greater_tuberosity", "humeral_shaft_dist"]) expect(fragmentAt(spec, f, lm(id))).toBe(1);
      const n = normalize(sub(lm("glenosphere_center"), lm("glenosphere_peg_tip")));
      // 受け皿の前の面は関節窩の中央から 3 mm 前
      expect(Math.abs(dot(sub(move({ cut: true, reduced: true }), lm("glenoid_center")), n) - TSA.radius - 3)).toBeLessThan(0.6);
    });
  }
});
