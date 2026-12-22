import { describe, expect, it } from "vitest";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";
import type { Vec3 } from "../src/types";

describe("menisci", () => {
  it("lie on the tibial plateau, medial and lateral, with narrow horns", () => {
    for (const s of ["L", "R"] as const) {
      const out = s === "L" ? 1 : -1;
      const center = atlas.landmark(`knee_center_${s}`).position;
      const tibia = geometry(`tibia_${s}`);
      for (const which of ["medial", "lateral"] as const) {
        const rim = Array.from({ length: 11 }, (_, i) => atlas.landmark(`meniscus_${which}${i + 1}_${s}`));
        for (const { position: p, meta } of rim) {
          expect(distanceToSurface(tibia, p)).toBeLessThan(0.5);
          // meta は小数 2 桁に丸めてある
          expect(Math.abs(Math.hypot(meta!.nx, meta!.nz) - 1)).toBeLessThan(0.01);
          // 内縁の上の面は骨の外にある
          const inner: Vec3 = [p[0] + meta!.nx * meta!.w, p[1] + meta!.dy + 0.7, p[2] + meta!.nz * meta!.w];
          expect(insideMesh(tibia, inner)).toBe(false);
        }
        expect(Math.sign((rim[5].position[0] - center[0]) * out)).toBe(which === "medial" ? -1 : 1);
        for (const end of [0, 10]) expect(rim[end].meta!.w).toBeLessThan(rim[5].meta!.w * 0.7);
      }
      // 内側の半月板は、前後に長い C 字形で、前後の角が開いている
      const m = (i: number) => atlas.landmark(`meniscus_medial${i}_${s}`).position;
      expect(distance(m(1), m(11))).toBeGreaterThan(30);
    }
  });

  it("the torn part moves towards the middle of the joint and stays attached at both ends", () => {
    for (const s of ["L", "R"] as const) {
      const shift = Array.from({ length: 11 }, (_, i) => atlas.landmark(`meniscus_medial${i + 1}_${s}`).meta!.s);
      expect([shift[0], shift[1], shift[9], shift[10]]).toEqual([0, 0, 0, 0]);
      expect(Math.max(...shift)).toBeGreaterThan(9);
      expect(Math.max(...shift)).toBeLessThanOrEqual(13);
    }
  });
});
