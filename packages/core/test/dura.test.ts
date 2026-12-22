import { describe, expect, it } from "vitest";
import { SCENARIOS } from "../src/scenarios";
import { duraRadius } from "../src/three/soft";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry } from "./helpers";

const mid = (v: string): Vec3 => {
  const a = atlas.point(`${v}_canal_ant`);
  const b = atlas.point(`${v}_canal_post`);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
};

describe("dural sac", () => {
  it("leaves the normal lumbar canal open (does not touch the bone)", () => {
    const levels = ["L1", "L2", "L3", "L4", "L5"];
    const geoms = Object.fromEntries(levels.map((v) => [v, geometry(v)]));
    let minClear = Infinity;
    for (let i = 0; i < levels.length - 1; i++) {
      const [a, b] = [mid(levels[i]), mid(levels[i + 1])];
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const p: Vec3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const d = Math.min(distanceToSurface(geoms[levels[i]], p), distanceToSurface(geoms[levels[i + 1]], p));
        minClear = Math.min(minClear, d - Math.max(duraRadius(levels[i]), duraRadius(levels[i + 1])));
      }
    }
    // 以前の半径 7 mm では骨に食い込んでいた (余裕 −0.6 mm)
    expect(minClear).toBeGreaterThan(0.5);
  });

  it("degenerative spondylolisthesis: open before the slip, narrowed after", () => {
    const s = SCENARIOS.find((x) => x.id === "degenerative-spondylolisthesis")!;
    expect(s.before.soft?.cordCompression ?? {}).toEqual({});
    expect(s.before.soft?.flavum ?? []).toEqual([]);
    const after = s.after.soft?.cordCompression?.L4;
    expect(after).toBeDefined();
    expect(duraRadius("L4", after)).toBeLessThan(duraRadius("L4") * 0.6);
  });
});
