import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { capitellarOcd, fragmentAt, fracturedPoint, limbAxes } from "../src/fracture";
import { add, distance, scale } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("osteochondritis dissecans of the capitellum", () => {
  for (const s of ["L", "R"] as const) {
    const bone = `humerus_${s}`;
    const f = limbAxes(atlas, bone)!;
    const c = toLocal(f, atlas.landmark(`capitellum_center_${s}`).position);
    /** 小頭の中心から病巣の軸 (前から 30° 下) に沿って r mm の点 */
    const on = (r: number): Vec3 => add(add(add(f.origin, scale(f.left, 35.5)), scale(f.up, c[1] - 0.5 * r)), scale(f.ant, c[2] + 0.866 * r));

    it(`the lesion lies at the joint surface of the capitellum (${s})`, () => {
      const mesh = geometry(bone);
      expect(Math.abs(c[0] - 35.5)).toBeLessThan(3);
      expect(insideMesh(mesh, on(4.8))).toBe(true);
      expect(insideMesh(mesh, on(8))).toBe(false);
      const loose = capitellarOcd(s, "loose");
      const flake = loose.fragments[fragmentAt(loose, f, on(4.8))];
      expect(flake.material).toBe("necrotic");
      expect(loose.fragments[fragmentAt(loose, f, on(3.8))].removed).toBe(true); // かけらの底の隙間
      expect(loose.fragments[fragmentAt(loose, f, on(0))].material).toBeUndefined();
    });

    it(`the loose body moves out to the front, and the plug fills the core (${s})`, () => {
      const p = on(4.8);
      const q = fracturedPoint([capitellarOcd(s, "displaced")], atlas, bone, p);
      expect(distance(p, q)).toBeGreaterThan(8);
      expect(insideMesh(geometry(bone), q)).toBe(false);
      const graft = capitellarOcd(s, "graft");
      for (const r of [4.8, 2, -1]) expect(graft.fragments[fragmentAt(graft, f, on(r))].material).toBe("graft");
      expect(graft.fragments[fragmentAt(graft, f, on(-3))].material).toBeUndefined();
      expect(insideMesh(geometry(bone), on(-3))).toBe(true); // 柱の底は骨の中
    });
  }
});
