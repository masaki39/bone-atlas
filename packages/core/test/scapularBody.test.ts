import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, SCAPULAR_BODY_PLATES, scapularBodyFracture } from "../src/fracture";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";
import type { Vec3 } from "../src/types";

const spec = scapularBodyFracture("L");
const f = fractureAxes(atlas, spec)!;

describe("肩甲骨体部骨折", () => {
  it("関節窩の側と下の骨片に分かれ、どちらのプレートも両方の骨片にスクリューが入る", () => {
    expect(fragmentAt(spec, f, atlas.landmark("glenoid_center_L").position)).toBe(1);
    for (const { points, screws } of Object.values(SCAPULAR_BODY_PLATES)) {
      const sides = screws.map((i) => fragmentAt(spec, f, fromLocal(f, points[i - 1].slice(0, 3) as unknown as Vec3)));
      expect(sides.filter((x) => x === 0).length).toBeGreaterThan(1);
      expect(sides.filter((x) => x === 1).length).toBeGreaterThan(1);
    }
  });

  it("プレートの点は骨の面にあり、スクリューは骨の中を通る", () => {
    for (const { points } of Object.values(SCAPULAR_BODY_PLATES)) for (const [l, u, a, depth] of points) {
      expect(distanceToSurface(geometry("scapula_L"), fromLocal(f, [l, u, a]))).toBeLessThan(0.3);
      expect(insideMesh(geometry("scapula_L"), fromLocal(f, [l, u, a + depth / 2])), `${l},${u}`).toBe(true);
    }
  });
});
