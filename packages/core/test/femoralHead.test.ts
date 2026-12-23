import { describe, expect, it } from "vitest";
import { femoralHeadFracture, fractureAxes, fracturedPoint, fragmentAt, traumaticHipDislocation } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const POSTURE = { shift: [11, 24, -51] as [number, number, number], flexion: 25, adduction: 12, internal: 30 };

describe("femoral head fracture and dislocation", () => {
  for (const s of ["L", "R"] as const) {
    const lm = (id: string) => atlas.landmark(`${id}_${s}`);
    const split = femoralHeadFracture(s, { displaced: 5, posture: POSTURE });
    const move = (id: string) => fracturedPoint([split], atlas, `femur_${s}`, lm(id).position);
    const c = () => lm("femoral_head_center").position;

    it(`${s}: 脱臼しても骨片は寛骨臼に残り、骨頭の残りは後ろの上へ動く`, () => {
      expect(distance(move("femoral_head_screw1_entry"), lm("femoral_head_screw1_entry").position)).toBeLessThan(9);
      expect(move("femoral_head_center")[2]).toBeLessThan(c()[2] - 40);
      expect(move("femoral_head_center")[1]).toBeGreaterThan(c()[1] + 15);
    });

    it(`${s}: スクリューは骨片から入り、割れ目を越えて頸部側に届く`, () => {
      const whole = femoralHeadFracture(s);
      const f = fractureAxes(atlas, whole)!;
      for (const i of [1, 2]) {
        expect(fragmentAt(whole, f, lm(`femoral_head_screw${i}_entry`).position)).toBe(0);
        expect(fragmentAt(whole, f, lm(`femoral_head_screw${i}_tip`).position)).toBe(1);
      }
      // 割れ目は骨頭の中に収まり、頸部・転子・骨幹には及ばない
      for (const id of ["greater_trochanter", "lesser_trochanter", "medial_epicondyle", "lateral_epicondyle"]) expect(fragmentAt(whole, f, lm(id).position)).toBe(1);
      const neck = c().map((v, i) => v + [0.755 * (s === "L" ? 1 : -1), -0.64, 0.18][i] * 22 + [0, -6, 6][i]) as [number, number, number];
      expect(fragmentAt(whole, f, neck)).toBe(1);
    });

    it(`${s}: 90° 曲げると膝が前を向き、骨頭の中心は動かない`, () => {
      const at = (id: string) => fracturedPoint([traumaticHipDislocation(s, { flexion: 90 })], atlas, `femur_${s}`, lm(id).position);
      expect(distance(at("femoral_head_center"), c())).toBeLessThan(1e-6);
      expect(at("lateral_epicondyle")[2]).toBeGreaterThan(c()[2] + 300);
    });
  }
});
