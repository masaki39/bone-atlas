import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, limbAxes, PIP_STEMS, pipArthritis } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("PIP 関節の変形性関節症と人工関節", () => {
  it("指先が掌側へ曲がり、尺側へ傾く", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `finger2Pip_${s}`)!;
      const g = posedLookup(atlas, {}, [], pipArthritis(s));
      const [a, b] = [atlas.landmark(`finger2_dip_${s}`).position, g(`finger2_dip_${s}`)].map((p) => toLocal(f, p as Vec3));
      expect(b[0] - a[0]).toBeLessThan(-2);
      expect(b[2] - a[2]).toBeGreaterThan(2);
    }
  });

  it("人工関節の軸は、切った骨の中に収まる", () => {
    for (const s of ["L", "R"] as const) {
      const [spec] = pipArthritis(s, { resected: true });
      const f = fractureAxes(atlas, spec)!;
      PIP_STEMS.forEach(([a, b], i) => {
        for (const t of [0.05, 0.3, 0.6, 1]) {
          const p = fromLocal(f, a.map((x, k) => x + (b[k] - x) * t) as Vec3);
          expect(insideMesh(geometry(`finger2_${s}`), p), `${s} ${i} ${t}`).toBe(true);
          expect(fragmentAt(spec, f, p)).toBe(i);
        }
      });
      // 関節の面は取り除かれる
      expect(fragmentAt(spec, f, fromLocal(f, [0, 3, 0]))).toBe(2);
    }
  });
});
