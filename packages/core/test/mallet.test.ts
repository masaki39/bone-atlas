import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, malletFracture, moveFragment } from "../src/fracture";
import { islands } from "../src/three/solid";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const parts = (s: string) => {
  const g = geometry(`finger2_${s}`);
  return islands(g.positions, g.index);
};

describe("bony mallet finger", () => {
  it("bends only the distal phalanx, and keeps the dorsal fragment with the tendon", () => {
    for (const s of SIDES) {
      const [spec] = malletFracture(s, { flexion: 32, gap: 1.8, sublux: 1 });
      const f = fractureAxes(atlas, spec)!;
      // 指骨は丸ごと分かれ、中節骨と基節骨は動かない
      const bones = parts(s).filter((b) => b.index.length > 200).map((b) => ({ ...b, i: fragmentAt(spec, f, b.center) }));
      expect(bones.map((b) => b.i > 0).filter(Boolean)).toHaveLength(1);
      expect(bones).toHaveLength(3);
      const { positions } = geometry(`finger2_${s}`);
      const distal = bones.find((b) => b.i > 0)!.index.map((v) => [0, 1, 2].map((k) => positions[v * 3 + k]) as Vec3);
      const [dorsal, rest] = [1, 2].map((i) => distal.filter((p) => fragmentAt({ ...spec, fragments: spec.fragments.slice(1) }, f, p) === i - 1));
      expect(dorsal.length).toBeGreaterThan(8);
      expect(rest.length).toBeGreaterThan(dorsal.length);
      for (const p of dorsal) expect(distance(p, moveFragment(spec.fragments[1], f, p))).toBeLessThan(3);
      // 指先は掌側 (前) へ動く
      const tip = distal.reduce((a, b) => (b[1] < a[1] ? b : a));
      expect(moveFragment(spec.fragments[2], f, tip)[2] - tip[2]).toBeGreaterThan(4);
    }
  });

  it("the wires end inside the middle phalanx, and the joint wire crosses the extended distal phalanx", () => {
    for (const s of SIDES) {
      const g = geometry(`finger2_${s}`);
      const [spec] = malletFracture(s, { flexion: -9 });
      const f = fractureAxes(atlas, spec)!;
      for (const key of ["block", "joint"]) {
        expect(insideMesh(g, at(`mallet_${key}_tip_${s}`)), `${key} ${s}`).toBe(true);
        expect(fragmentAt(spec, f, at(`mallet_${key}_tip_${s}`))).toBe(0);
      }
      const [a, b] = [at(`mallet_joint_${s}`), at(`mallet_joint_tip_${s}`)];
      const back = malletFracture(s, { flexion: 9 })[0].fragments[2]; // 伸ばす前の骨へ戻す
      for (const mm of [8, 11, 14, 17]) {
        const p = a.map((x, i) => x + ((b[i] - x) * mm) / distance(a, b)) as Vec3;
        expect(insideMesh(g, moveFragment(back, f, p)), `${mm} ${s}`).toBe(true);
      }
    }
  });
});
