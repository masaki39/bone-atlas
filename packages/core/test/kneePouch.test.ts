import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { kneePoint, limbAxes } from "../src/fracture";
import { chondromatosisParts, KNEE_POUCH, LOOSE_BODIES, SYNOVIAL_NODULES } from "../src/kneePouch";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "femur_L")!;
const bones = ["femur_L", "tibia_L", "fibula_L", "patella_L"].map((b) => geometry(b));
const wall = (u: number) => {
  const i = KNEE_POUCH.findIndex((r) => r[0] >= u);
  const [a, b] = [KNEE_POUCH[i - 1], KNEE_POUCH[i]];
  return a.map((x, k) => x + ((b[k] - x) * (u - a[0])) / (b[0] - a[0]));
};

describe("滑膜骨軟骨腫症", () => {
  it("遊離体と結節が骨にめり込まない", () => {
    for (const [l, u, a, r] of [...LOOSE_BODIES, ...SYNOVIAL_NODULES]) for (const g of bones) {
      const p = fromLocal(f, kneePoint([l, u, a])) as Vec3;
      expect(signedDepth(g, p)).toBeLessThan(0);
      expect(distanceToSurface(g, p)).toBeGreaterThan(r);
    }
  });

  it("遊離体は袋の中にあり、結節は袋の面に付く。互いに重ならない", () => {
    const off = ([l, u, a]: number[]) => {
      const [, w, back, front] = wall(u);
      return Math.hypot(l / w, (a - (back + front) / 2) / ((front - back) / 2));
    };
    for (const b of LOOSE_BODIES) expect(off(b)).toBeLessThan(0.95);
    for (const n of SYNOVIAL_NODULES) expect(Math.abs(1 - off(n))).toBeLessThan(0.12);
    const all = [...LOOSE_BODIES, ...SYNOVIAL_NODULES];
    all.forEach((p, i) => all.slice(i + 1).forEach((q) => expect(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])).toBeGreaterThan(p[3] + q[3])));
  });

  it("病期ごとに見せるもの", () => {
    expect(([0, 1, 2, 3] as const).map(chondromatosisParts)).toEqual([{ nodules: false, loose: false }, { nodules: true, loose: false }, { nodules: true, loose: true }, { nodules: false, loose: true }]);
  });
});
