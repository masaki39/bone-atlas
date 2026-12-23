import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("massive cuff tear and superior capsular reconstruction", () => {
  it("the infraspinatus runs behind the scapula and head, below the spine, to the back of the greater tuberosity", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `glenoid_${s}`)!;
      const path = Array.from({ length: 10 }, (_, i) => toLocal(f, at(`infraspinatus${i + 1}_${s}`)));
      path.forEach((p, i) => {
        if (i) expect(p[0]).toBeGreaterThan(path[i - 1][0]);
        for (const bone of ["scapula", "humerus"]) expect(insideMesh(geometry(`${bone}_${s}`), at(`infraspinatus${i + 1}_${s}`)), `${bone} ${s} ${i}`).toBe(false);
      });
      expect(distanceToSurface(geometry(`humerus_${s}`), at(`infraspinatus10_${s}`))).toBeLessThan(5);
      const head = toLocal(f, at(`humeral_head_center_${s}`));
      expect(path[9][0] - head[0]).toBeGreaterThan(10);
      expect(path[9][2] - head[2]).toBeLessThan(-10);
      expect(path[4][1]).toBeLessThan(toLocal(f, at(`supraspinatus4_${s}`))[1] - 10);
    }
  });

  it("the graft spans from the upper glenoid to the greater tuberosity over the head and under the acromion", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `glenoid_${s}`)!;
      const g = geometry(`humerus_${s}`);
      const pts = [1, 2, 3, 4, 5, 6, 7].map((i) => `capsule_graft${i}_${s}`);
      for (const id of pts) for (const bone of ["scapula", "humerus"]) expect(insideMesh(geometry(`${bone}_${s}`), at(id)), id).toBe(false);
      expect(distanceToSurface(geometry(`scapula_${s}`), at(pts[0]))).toBeLessThan(3);
      expect(distance(at(pts[0]), at(`glenoid_superior_${s}`))).toBeLessThan(10);
      expect(distanceToSurface(g, at(pts[6]))).toBeLessThan(4);
      const top = Math.max(...pts.map((id) => toLocal(f, at(id))[1] + (atlas.landmark(id).meta as { h: number }).h));
      expect(top).toBeLessThan(toLocal(f, at(`acromion_inferior_${s}`))[1]);
    }
  });

  it("the glenoid anchors start at the surface and stay inside the scapula, apart from each other", () => {
    for (const s of SIDES) {
      const g = geometry(`scapula_${s}`);
      const ends = [1, 2].map((i) => [at(`capsule_anchor${i}_${s}`), at(`capsule_anchor${i}_tip_${s}`)]);
      for (const [p, tip] of ends) {
        expect(distanceToSurface(g, p)).toBeLessThan(0.5);
        for (const t of [0.2, 0.5, 0.8, 1]) {
          const q = p.map((v, k) => v + (tip[k] - v) * t) as Vec3;
          expect(insideMesh(g, q), `${s} ${t}`).toBe(true);
          if (t >= 0.5) expect(distanceToSurface(g, q), `${s} ${t}`).toBeGreaterThan(2);
        }
      }
      expect(distance(ends[0][1], ends[1][1])).toBeGreaterThan(6);
    }
  });
});
