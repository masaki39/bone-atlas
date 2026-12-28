import { expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes, OLECRANON_PLATE } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

it("olecranon plate: the points lie on the ulna and the screws stay in the bone", () => {
  const f = limbAxes(atlas, "elbow_L")!;
  const ulna = geometry("ulna_L");
  for (const p of OLECRANON_PLATE.points) expect(Math.abs(signedDepth(ulna, fromLocal(f, p)))).toBeLessThan(1.2);
  for (const [i, tip] of OLECRANON_PLATE.screws) {
    const from = OLECRANON_PLATE.points[i - 1];
    for (let t = 0.2; t <= 1; t += 0.1) expect(signedDepth(ulna, fromLocal(f, from.map((v, k) => v + (tip[k] - v) * t) as Vec3)), `screw ${i} at ${t}`).toBeGreaterThan(1);
  }
});
