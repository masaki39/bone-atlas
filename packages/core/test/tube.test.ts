import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildTube } from "../src/three/context";

describe("buildTube", () => {
  const points = [0, 10, 20].map((x) => new THREE.Vector3(x, 0, 0));
  const section = { ap: points.map(() => new THREE.Vector3(0, 0, 1)), widths: [1, 1, 1] };
  it("faces outwards, so single-sided materials show the near surface", () => {
    for (const s of [undefined, section]) {
      const g = buildTube(points, [3, 3, 3], 24, 4, s);
      const [p, index] = [g.getAttribute("position"), g.index!];
      const at = (i: number) => new THREE.Vector3().fromBufferAttribute(p, index.getX(i));
      for (let i = 0; i < index.count; i += 3) {
        const [a, b, c] = [at(i), at(i + 1), at(i + 2)];
        const n = b.clone().sub(a).cross(c.clone().sub(a));
        const out = a.clone().add(b).add(c).divideScalar(3).sub(new THREE.Vector3(10, 0, 0));
        expect(n.dot(out)).toBeGreaterThan(0);
      }
    }
  });
});
