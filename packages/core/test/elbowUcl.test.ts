import { describe, expect, it } from "vitest";
import { fracturedPoint, medialElbowOpening } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("ulnar collateral ligament of the elbow", () => {
  it("runs from the medial epicondyle to the ulna, with the published length", () => {
    // 前斜走線維の長さは 22〜54 mm と、報告によって幅がある
    for (const s of SIDES) for (const key of ["upper", "lower", "graft1_", "graft2_"]) {
      const p = Array.from({ length: 8 }, (_, i) => at(`elbow_ucl_${key}${i + 1}_${s}`));
      expect(distanceToSurface(geometry(`humerus_${s}`), p[0])).toBeLessThan(0.5);
      expect(distanceToSurface(geometry(`ulna_${s}`), p[7])).toBeLessThan(0.5);
      for (const q of p.slice(1, 7)) for (const b of ["humerus", "ulna"]) expect(insideMesh(geometry(`${b}_${s}`), q), `${key} ${s} ${b}`).toBe(false);
      const length = p.slice(1).reduce((sum, q, i) => sum + distance(q, p[i]), 0);
      expect(length).toBeGreaterThan(22);
      expect(length).toBeLessThan(54);
    }
  });

  it("the tunnels stay inside the bones", () => {
    for (const s of SIDES) {
      const holes = [["humerus", at(`elbow_ucl_graft1_1_${s}`), at(`elbow_ucl_socket_tip_${s}`), 2.25], ...[1, 2].map((i) => ["ulna", at(`elbow_ucl_graft${i}_8_${s}`), at(`elbow_ucl_deep_${s}`), 1.75])] as [string, Vec3, Vec3, number][];
      for (const [bone, a, b, r] of holes) for (const t of [0.5, 0.75, 1]) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        expect(insideMesh(geometry(`${bone}_${s}`), p), `${bone} ${s} ${t}`).toBe(true);
        expect(distanceToSurface(geometry(`${bone}_${s}`), p), `${bone} ${s} ${t}`).toBeGreaterThan(r);
      }
    }
  });

  it("the tear opens the inner side, and the forearm stays clear of the humerus", () => {
    for (const s of SIDES) {
      const specs = medialElbowOpening(s, 9);
      const g = posedLookup(atlas, {}, [], specs);
      const gap = (get: (id: string) => Vec3) => distance(get(`elbow_ucl_upper1_${s}`), get(`elbow_ucl_upper8_${s}`));
      expect(gap(g) - gap(at)).toBeGreaterThan(3);
      const humerus = geometry(`humerus_${s}`);
      const depth = (moved: boolean) => {
        let worst = 0;
        for (const b of ["ulna", "radius"]) {
          const pos = geometry(`${b}_${s}`).positions;
          for (let i = 0; i < pos.length; i += 9) {
            const q: Vec3 = [pos[i], pos[i + 1], pos[i + 2]];
            const p = moved ? fracturedPoint(specs, atlas, `${b}_${s}`, q) : q;
            if (insideMesh(humerus, p)) worst = Math.max(worst, distanceToSurface(humerus, p));
          }
        }
        return worst;
      };
      expect(depth(true)).toBeLessThanOrEqual(depth(false) + 0.5);
    }
  });
});
