import { describe, expect, it } from "vitest";
import { dislocatedHip, fracturedPoint } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance, sub } from "../src/vec";
import { atlas } from "./helpers";

describe("developmental dislocation of the hip", () => {
  for (const s of ["L", "R"] as const) {
    const k = s === "L" ? 1 : -1;
    const at = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const moved = (m: Parameters<typeof dislocatedHip>[1], id: string): Vec3 => fracturedPoint([dislocatedHip(s, m)], atlas, `femur_${s}`, at(id));

    it(`${s}: 骨頭が外・上・後ろへ外れ、大腿骨全体が一緒に動く`, () => {
      const m = { lateral: 24, up: 40, posterior: 14 };
      const d = sub(moved(m, "femoral_head_center"), at("femoral_head_center"));
      expect(d[0] * k).toBeGreaterThan(15);
      expect(d[1]).toBeGreaterThan(30);
      expect(d[2]).toBeLessThan(0);
      expect(distance(moved(m, "femoral_head_center"), moved(m, "greater_trochanter"))).toBeCloseTo(distance(at("femoral_head_center"), at("greater_trochanter")), 3);
    });

    it(`${s}: 整復した肢位では、骨頭は寛骨臼に残り、膝は前と外側を向く`, () => {
      const m = { flexion: 100, abduction: 45 };
      const head = moved(m, "femoral_head_center");
      expect(distance(head, at("femoral_head_center"))).toBeLessThan(2);
      const thigh = sub(moved(m, "knee_center"), head);
      expect(thigh[2]).toBeGreaterThan(200);
      expect(thigh[0] * k).toBeGreaterThan(200);
      expect(Math.abs(thigh[1])).toBeLessThan(120);
    });
  }
});
