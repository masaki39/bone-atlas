import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, METATARSAL_STRESS, metatarsalStressFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("metatarsal stress fracture", () => {
  it("lies in the distal half of the shaft of the second metatarsal", () => {
    for (const s of ["L", "R"] as const) {
      const spec = metatarsalStressFracture(s);
      const f = fractureAxes(atlas, spec)!;
      const base = toLocal(f, atlas.landmark(`metatarsal2_base_${s}`).position)[2];
      expect(METATARSAL_STRESS[2]).toBeLessThan(-10);
      expect(METATARSAL_STRESS[2]).toBeGreaterThan(base / 2);
      // 中心は骨の断面の中にある
      const { positions: P } = geometry(`metatarsal2_${s}`);
      const near = Array.from({ length: P.length / 3 }, (_, i) => toLocal(f, [P[3 * i], P[3 * i + 1], P[3 * i + 2]] as Vec3)).filter((q) => Math.abs(q[2] - METATARSAL_STRESS[2]) < 10);
      for (const k of [0, 1] as const) {
        expect(Math.min(...near.map((q) => q[k]))).toBeLessThan(METATARSAL_STRESS[k] - 2);
        expect(Math.max(...near.map((q) => q[k]))).toBeGreaterThan(METATARSAL_STRESS[k] + 2);
      }
      const at = (a: number): Vec3 => [0, 1, 2].map((i) => f.origin[i] + f.left[i] * 0.5 + f.up[i] * 4.2 + f.ant[i] * a) as Vec3;
      expect(fragmentAt(spec, f, at(-20))).toBe(0);
      expect(fragmentAt(spec, f, at(-22))).not.toBe(0);
    }
  });
});
