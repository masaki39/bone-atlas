import { describe, expect, it } from "vitest";
import { fracturedPoint, INDEX_REST, indexFingerPosture, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { dot, sub } from "../src/vec";
import { atlas } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("index finger posture", () => {
  it("flexes and hyperextends the joints by the given angles on both sides", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `finger2Pip_${s}`)!;
      const angle = (m: { pip: number; dip: number }, a: Vec3, b: Vec3) => {
        const [p, q] = [a, b].map((x) => fracturedPoint([indexFingerPosture(s, m)], atlas, `finger2_${s}`, x));
        const w = sub(q, p);
        return (Math.atan2(dot(w, f.ant), -dot(w, f.up)) * 180) / Math.PI; // 掌側へ曲がると正
      };
      const middle: [Vec3, Vec3] = [at(`central_slip7_${s}`), at(`lateral_band_radial6_${s}`)];
      const distal: [Vec3, Vec3] = [at(`lateral_band_radial7_${s}`), at(`mallet_joint_${s}`)]; // 末節骨の付け根と、指先の外
      const rest = { pip: INDEX_REST, dip: 0 };
      for (const m of [{ pip: -25, dip: 45 }, { pip: 55, dip: -20 }]) {
        expect(angle(m, ...middle) - angle(rest, ...middle)).toBeCloseTo(m.pip - INDEX_REST, 0);
        expect(angle(m, ...distal) - angle(rest, ...distal)).toBeCloseTo(m.pip - INDEX_REST + m.dip, 0);
      }
    }
  });

  it("the lateral bands pass on either side of the PIP joint and meet over the middle phalanx", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `finger2Pip_${s}`)!;
      const x = (id: string) => dot(sub(at(`${id}_${s}`), f.origin), f.left);
      expect(x("lateral_band_radial3")).toBeGreaterThan(3);
      expect(x("lateral_band_ulnar3")).toBeLessThan(-3);
      expect(x("lateral_band_radial6") - x("lateral_band_ulnar6")).toBeLessThan(2.5);
    }
  });
});
