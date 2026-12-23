import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { distalRadiusFracture, fragmentAt, HAND_BONES, limbAxes, volarBartonFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("volar Barton fracture (%s)", (side) => {
  const f = limbAxes(atlas, `radius_${side}`)!;
  const [spec, ...hand] = volarBartonFracture(side, { volar: 5, proximal: 6, tilt: 8 });

  it("splits the joint surface into volar and dorsal parts and leaves the shaft whole", () => {
    const bone = geometry(`radius_${side}`);
    const count = [0, 0];
    for (let l = -14; l <= 14; l++) for (let a = -8; a <= 20; a++) {
      const p = fromLocal(f, [l, -40, a]) as Vec3;
      if (insideMesh(bone, p)) count[fragmentAt(spec, f, p)]++;
    }
    const volar = count[0] / (count[0] + count[1]);
    expect(volar).toBeGreaterThan(0.25);
    expect(volar).toBeLessThan(0.6);
    const { positions: p } = bone;
    for (let i = 0; i < p.length; i += 3) {
      const q: Vec3 = [p[i], p[i + 1], p[i + 2]];
      if (toLocal(f, q)[1] > 1) expect(fragmentAt(spec, f, q)).toBe(1);
    }
  });

  it("the whole hand moves with the volar fragment", () => {
    expect(hand).toHaveLength(HAND_BONES.length);
    const { rotate, shift } = spec.fragments[0];
    for (const h of hand) expect(h.fragments[0]).toMatchObject({ rotate, shift });
    expect(spec.fragments[1].shift).toBeUndefined();
  });

  it("a Smith fracture tilts the other way from a Colles fracture", () => {
    const [colles, smith] = [32, -22].map((dorsal) => distalRadiusFracture(side, { dorsal })[0].fragments[1].rotate![0]);
    expect(colles * smith).toBeLessThan(0);
  });
});
