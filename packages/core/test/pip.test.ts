import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, moveFragment, pipFractureDislocation } from "../src/fracture";
import { toLocal } from "../src/anatomy";
import { islands } from "../src/three/solid";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const phalanges = (s: string) => {
  const { positions, index } = geometry(`finger2_${s}`);
  return islands(positions, index)
    .filter((b) => b.index.length > 200)
    .sort((a, b) => b.center[1] - a.center[1])
    .map((b) => b.index.map((v) => [0, 1, 2].map((k) => positions[v * 3 + k]) as Vec3));
};

describe("PIP joint fracture-dislocation", () => {
  it("splits the finger at the joint: the proximal phalanx stays, the middle and distal phalanges move dorsally", () => {
    for (const s of SIDES) {
      const [spec] = pipFractureDislocation(s);
      const f = fractureAxes(atlas, spec)!;
      const [proximal, middle, distal] = phalanges(s);
      // 骨の点は、関節の境の平面から 0.45 mm を超えて反対側に入らない
      const inside = (p: Vec3) => Math.min(...spec.fragments[0].planes.map(({ n, k }) => (toLocal(f, p).reduce((t, x, i) => t + x * n[i], 0) - k) / Math.hypot(...n)));
      expect(Math.min(...proximal.map(inside))).toBeGreaterThan(-0.45);
      expect(Math.max(...middle.map(inside))).toBeLessThan(0.45);
      expect(distal.every((p) => fragmentAt(spec, f, p) === 3)).toBe(true);
      const o = at(`finger2_pip_${s}`);
      const moved = toLocal(f, moveFragment(spec.fragments[3], f, o));
      expect(moved[2]).toBeLessThan(-4); // 背側
      expect(moved[1]).toBeGreaterThan(3); // 近位
    }
  });

  it("breaks off more than half of the joint surface, and returns to the original shape when reduced", () => {
    for (const s of SIDES) {
      const [spec] = pipFractureDislocation(s);
      const f = fractureAxes(atlas, spec)!;
      const depth = (p: Vec3) => toLocal(f, p);
      const rim = phalanges(s)[1].map(depth).filter((q) => q[1] > -2);
      const [lo, hi] = [Math.min(...rim.map((q) => q[2])), Math.max(...rim.map((q) => q[2]))];
      const edge = -0.5 / 0.936; // 骨折線が関節の高さを横切る所
      expect((hi - edge) / (hi - lo)).toBeGreaterThan(0.5);
      expect((hi - edge) / (hi - lo)).toBeLessThan(0.65);
      const [back] = pipFractureDislocation(s, { amount: 0 });
      for (const frag of back.fragments) expect(distance(moveFragment(frag, f, at(`finger2_dip_${s}`)), at(`finger2_dip_${s}`))).toBeCloseTo(0, 6);
    }
  });

  it("both graft screws enter through the graft and end in the dorsal bone, apart from each other", () => {
    for (const s of SIDES) {
      const g = geometry(`finger2_${s}`);
      const [spec] = pipFractureDislocation(s, { amount: 0, stage: "graft" });
      const f = fractureAxes(atlas, spec)!;
      for (const i of [1, 2]) {
        const [a, b] = [at(`hemi_hamate_screw${i}_${s}`), at(`hemi_hamate_screw${i}_tip_${s}`)];
        expect([fragmentAt(spec, f, a), fragmentAt(spec, f, b)], `${i} ${s}`).toEqual([1, 2]);
        expect(insideMesh(g, b), `${i} ${s}`).toBe(true);
      }
      expect(distance(at(`hemi_hamate_screw1_${s}`), at(`hemi_hamate_screw2_${s}`))).toBeGreaterThan(2.6);
    }
  });
});
