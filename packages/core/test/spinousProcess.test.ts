import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, spinousProcessFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { atlas } from "./helpers";

describe("棘突起の裂離骨折", () => {
  it("棘突起の先だけが下・うしろへずれ、椎体と脊柱管は動かない", () => {
    for (const bone of ["C7", "T1"] as const) {
      const spec = spinousProcessFracture(bone, { drop: 5, back: 3, tilt: 12 });
      const f = fractureAxes(atlas, spec)!;
      expect(fragmentAt(spec, f, atlas.landmark(`${bone}_spinous`).position)).toBe(0);
      const g = posedLookup(atlas, {}, [], [spec]);
      const [a, b] = [atlas.landmark(`${bone}_spinous`).position, g(`${bone}_spinous`)];
      expect(b[1] - a[1]).toBeLessThan(-5);
      expect(b[2] - a[2]).toBeLessThan(0);
      for (const id of [`${bone}_canal_post`, `${bone}_sup_ant`]) {
        const [p, q] = [atlas.landmark(id).position, g(id)];
        expect(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])).toBeLessThan(1e-6);
      }
    }
  });
});
