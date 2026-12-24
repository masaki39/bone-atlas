import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { posedLookup } from "../src/three/rig";
import { DIP_FUSION_SCREW, dipArthritis, fractureAxes, fragmentAt } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("DIP 関節の変形性関節症と固定術", () => {
  it("指先は掌側へ曲がり、尺側へ傾く", () => {
    for (const s of ["L", "R"] as const) {
      const spec = dipArthritis(s);
      const f = fractureAxes(atlas, spec[0])!;
      const id = `mallet_joint_${s}`;
      const [a, b] = [atlas.landmark(id).position, posedLookup(atlas, {}, [], spec)(id)].map((p) => toLocal(f, p));
      expect(b[0] - a[0]).toBeLessThan(-3);
      expect(b[2] - a[2]).toBeGreaterThan(3);
    }
  });

  it("スクリューは末節骨から中節骨へ、骨の中を通る", () => {
    for (const s of ["L", "R"] as const) {
      const spec = dipArthritis(s, { stage: "fused" })[0];
      const f = fractureAxes(atlas, spec)!;
      const close = spec.fragments[1].shift![1];
      const [a, b] = DIP_FUSION_SCREW;
      const parts = [0, 0.15, 0.3, 0.7, 0.85, 1].map((t) => {
        const q = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        // 合わせた後の位置を、もとの骨の位置へ戻して確かめる
        const rest = fromLocal(f, t < 0.5 ? [q[0], q[1] - close, q[2]] : q);
        expect(insideMesh(geometry(`finger2_${s}`), rest), `${s} ${t}`).toBe(true);
        return fragmentAt(spec, f, rest);
      });
      expect(parts).toEqual([1, 1, 1, 0, 0, 0]);
    }
  });
});
