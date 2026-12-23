import { describe, expect, it } from "vitest";
import { DFR_LEVEL, fractureAxes, fracturedPoint, fragmentAt, kneePoint, periprostheticKneeFracture } from "../src/fracture";
import { fromLocal } from "../src/anatomy";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("periprosthetic fracture above a knee replacement", () => {
  for (const s of ["L", "R"] as const) {
    const femur = (m = {}) => periprostheticKneeFracture(s, m)[0];
    const f = fractureAxes(atlas, femur())!;
    const kind = (spec: ReturnType<typeof femur>, p: [number, number, number]) => spec.fragments[fragmentAt(spec, f, p)];

    it(`${s}: 骨折は大腿骨の部品のすぐ上にあり、部品は遠位の骨片と一緒に動く`, () => {
      const broken = femur({ extension: 20, shortening: 12, posterior: 6 });
      const metal = broken.fragments.filter((x) => x.material === "metal");
      expect(metal).toHaveLength(5);
      const distal = broken.fragments.at(-1)!;
      for (const x of metal) expect([x.rotate, x.shift]).toEqual([distal.rotate, distal.shift]);
      // 前の部品の上の縁 (膝の中心から 54 mm) は骨折線より下、その 15 mm 上は骨幹
      expect(kind(broken, fromLocal(f, kneePoint([0, 52, 10])))).toBe(distal);
      expect(kind(broken, fromLocal(f, kneePoint([0, 75, 10]))).rotate).toBeUndefined();
    });

    it(`${s}: 脛骨は、骨折の転位と同じだけ動く`, () => {
      const knee = atlas.landmark(`knee_center_${s}`).position;
      const spec = periprostheticKneeFracture(s, { extension: 20, shortening: 12, posterior: 6 });
      const [a, b] = [periprostheticKneeFracture(s), spec].map((x) => fracturedPoint(x, atlas, `tibia_${s}`, knee));
      expect(distance(a, b)).toBeCloseTo(Math.hypot(12, 6), 0);
    });

    it(`${s}: プレートの骨幹のスクリューは骨折より上、顆部のスクリューは骨折より下の骨にある`, () => {
      const spec = femur();
      for (const i of [7, 9, 10]) expect(fragmentAt(spec, f, atlas.landmark(`distal_plate${i}_${s}`).position)).toBe(5);
      for (const i of [1, 2, 3, 4, 5]) for (const tip of ["", "_tip"]) expect(fragmentAt(spec, f, atlas.landmark(`condyle_screw${i}${tip}_${s}`).position), `${i}${tip}`).toBe(6);
    });

    it(`${s}: 遠位置換では、骨幹の切り口より下の骨が無くなり、部品は残る`, () => {
      const spec = femur({ replaced: true });
      expect(kind(spec, fromLocal(f, [0, DFR_LEVEL - 10, 0])).removed).toBe(true);
      expect(kind(spec, fromLocal(f, [0, DFR_LEVEL + 10, 0])).removed).toBeUndefined();
      expect(kind(spec, fromLocal(f, kneePoint([20, 5, 0]))).material).toBe("metal");
    });
  }
});
