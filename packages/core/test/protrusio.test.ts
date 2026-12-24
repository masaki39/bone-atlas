import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { bendPoint, lerpFractures, limbAxes, PROTRUSIO, PROTRUSIO_SHIFT, protrusioAcetabuli } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

for (const side of ["L", "R"] as const) {
  describe(`寛骨臼底突出 ${side}`, () => {
    const f = limbAxes(atlas, `hip_${side}`)!;
    const spec = protrusioAcetabuli(side);
    const g = geometry(`hip_${side}`);
    const points = Array.from({ length: g.positions.length / 3 }, (_, i): [Local, Local] => {
      const p: Vec3 = [g.positions[i * 3], g.positions[i * 3 + 1], g.positions[i * 3 + 2]];
      return [toLocal(f, p), toLocal(f, bendPoint(spec, f, p))];
    });
    it("底は骨頭と同じだけ沈み、離れた所は動かない", () => {
      const floor = toLocal(f, bendPoint(spec, f, fromLocal(f, [-28, 0, 0])));
      expect(floor[0]).toBeCloseTo(-28 + PROTRUSIO_SHIFT[0], 3);
      for (const [p, q] of points) if (Math.hypot(...p) > 76) expect(Math.hypot(...p.map((x, i) => x - q[i]))).toBeLessThan(1e-6);
      for (const id of ["ASIS", "pubic_tubercle", "acetabular_edge"]) {
        const p = atlas.landmarks.get(`${id}_${side}`)!.position;
        expect(Math.hypot(...bendPoint(spec, f, p).map((x, i) => x - p[i])), id).toBeLessThan(3);
      }
    });
    it("底が腸骨坐骨線 (内側へ 42 mm) を 6〜15 mm 越える (中等度)", () => {
      const over = Math.max(...points.filter(([p]) => Math.hypot(...p) < 34).map(([, q]) => -q[0])) - 42;
      expect(over).toBeGreaterThan(6);
      expect(over).toBeLessThanOrEqual(15);
    });
    it("沈んだ骨頭が寛骨にめり込まない", () => {
      const r = atlas.landmark(`femoral_head_center_${side}`).meta!.radius!;
      for (const [, q] of points) expect(Math.hypot(...q.map((x, i) => x - PROTRUSIO_SHIFT[i]))).toBeGreaterThan(r - 1);
    });
    it("間の状態は、深さが途中になる", () => {
      const mid = lerpFractures([], [spec], 0.5).find((x) => x.bone === `hip_${side}`)!;
      expect(mid.protrude!.amount).toBeCloseTo(0.5);
      expect(mid.protrude!.depth).toBe(PROTRUSIO.depth);
    });
  });
}
