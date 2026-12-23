import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { comminutedPhalanxFracture, fragmentAt, limbAxes, PHALANX_FIXATOR } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("external fixation of the phalanx (%s)", (side) => {
  const { frame, levels, center, dir, length, bar } = PHALANX_FIXATOR;
  const f = limbAxes(atlas, `${frame}_${side}`)!;
  const at = (u: number, out: number) => fromLocal(f, [center[0] + dir[0] * out, u, center[1] + dir[2] * out]) as Vec3;
  const [spec] = comminutedPhalanxFracture(side);

  it("two pins hold each main fragment through the middle of the bone", () => {
    expect(levels.map((u) => fragmentAt(spec, f, at(u, 0)))).toEqual([0, 0, 1, 1]);
    for (const u of levels) for (const out of [-2, 0, 2]) expect(insideMesh(geometry(`finger2_${side}`), at(u, out)), `${u} ${out}`).toBe(true);
    for (const u of levels) expect(insideMesh(geometry(`finger2_${side}`), at(u, bar))).toBe(false);
    expect(length).toBeGreaterThan(bar);
  });

  it("the shaft between them is broken into four pieces, and reduction restores the length", () => {
    // 骨のメッシュが粗く、頂点では小さい骨片を数えられないので、骨の中の 1 mm おきの点で数える
    const bone = geometry(`finger2_${side}`);
    const n = spec.fragments.map(() => 0);
    for (let l = -6; l <= 6; l++) for (let a = -5; a <= 5; a++) for (let u = 3; u >= -24; u--) {
      const p = fromLocal(f, [l, u, a]) as Vec3;
      if (insideMesh(bone, p)) n[fragmentAt(spec, f, p)]++;
    }
    expect(n).toHaveLength(6);
    expect(Math.min(...n)).toBeGreaterThan(30);
    const [reduced] = comminutedPhalanxFracture(side, 0);
    expect(Math.hypot(...reduced.fragments[1].shift!)).toBe(0);
    for (const x of reduced.fragments.slice(2)) expect(Math.hypot(...x.shift!)).toBeLessThan(0.6);
  });
});
