import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fragmentAt, fracturedPoint, limbAxes, talarDomeLesion } from "../src/fracture";
import { add, distance, scale } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const world = (s: string, [l, u, a]: Vec3): Vec3 => {
  const f = limbAxes(atlas, `heel_${s}`)!;
  return add(add(add(f.origin, scale(f.left, l)), scale(f.up, u)), scale(f.ant, a));
};

describe("osteochondral lesion of the talus", () => {
  it("the plug lies inside the talus on the medial side of the dome", () => {
    for (const s of SIDES) {
      const talus = geometry(`talus_${s}`);
      const spec = talarDomeLesion(s, { stage: "graft" })[0];
      const f = limbAxes(atlas, `heel_${s}`)!;
      expect(insideMesh(talus, world(s, [-25, 18, 11]))).toBe(true);
      expect(insideMesh(talus, world(s, [-25, 26, 11]))).toBe(false);
      for (let i = 0; i < 12; i++) {
        const t = (i * Math.PI) / 6;
        expect(insideMesh(talus, world(s, [-25 + 5 * Math.cos(t), 11, 11 + 5 * Math.sin(t)]))).toBe(true);
      }
      expect(spec.fragments[fragmentAt(spec, f, world(s, [-25, 18, 11]))].material).toBe("graft");
      expect(spec.fragments[fragmentAt(spec, f, world(s, [-12, 18, 11]))].material).toBeUndefined();
    }
  });

  it("the osteotomy frees the malleolus, exits lateral to the lesion and swings medially in the coronal plane", () => {
    for (const s of SIDES) {
      const specs = talarDomeLesion(s, { stage: "bed", malleolus: 50 });
      const tibia = specs.find((x) => x.bone === `tibia_${s}`)!;
      const f = limbAxes(atlas, `heel_${s}`)!;
      const moves = (p: Vec3) => fragmentAt(tibia, f, p) === 0;
      expect(moves(at(`medial_malleolus_${s}`))).toBe(true);
      expect(moves(at(`ankle_center_${s}`))).toBe(false);
      // 病巣の外側の縁の真上は、動く骨片に入る
      expect(moves(world(s, [-20, 25, 11]))).toBe(true);
      // スクリューは骨切りをまたぐ
      for (const i of [1, 2]) {
        expect(moves(at(`medial_malleolar_screw${i}_entry_${s}`))).toBe(true);
        expect(moves(at(`medial_malleolar_screw${i}_tip_${s}`))).toBe(false);
      }
      const p = world(s, [-28, 32, 8]);
      const q = fracturedPoint(specs, atlas, `tibia_${s}`, p);
      expect(toLocal(f, q)[0]).toBeLessThan(toLocal(f, p)[0] - 10);
      expect(Math.abs(q[2] - p[2])).toBeLessThan(3);
      const still = talarDomeLesion(s, { stage: "graft", malleolus: 0 });
      expect(distance(fracturedPoint(still, atlas, `tibia_${s}`, p), p)).toBeLessThan(1e-6);
    }
  });
});
