import { describe, expect, it } from "vitest";
import { acetabularDysplasia, camFemur, fracturedPoint } from "../src/fracture";
import { alphaAngle, lateralCenterEdge } from "../src/measures";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { distance, scale, add } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

/** 骨頭の中心から 24.5–40 mm にある頸部の頂点と、寛骨のいちばん近い距離 (めり込めば 0) */
function clearance(side: "L" | "R", cam: number): number {
  const spec = [camFemur(side, { cam, flexion: 85, internal: 20 })];
  const c = at(`femoral_head_center_${side}`);
  const v = geometry(`femur_${side}`).positions;
  let best = Infinity;
  for (let i = 0; i < v.length; i += 3) {
    const p = fracturedPoint(spec, atlas, `femur_${side}`, [v[i], v[i + 1], v[i + 2]]);
    const r = distance(p, c);
    if (r < 24.5 || r > 40) continue;
    best = Math.min(best, insideMesh(geometry(`hip_${side}`), p) ? 0 : distanceToSurface(geometry(`hip_${side}`), p));
  }
  return best;
}

describe("femoroacetabular impingement", () => {
  it("the alpha angle is normal at rest and above the cam threshold with the bump", () => {
    for (const s of SIDES) {
      expect(alphaAngle(at, s)).toBeGreaterThan(38);
      expect(alphaAngle(at, s)).toBeLessThan(55);
      const cam = alphaAngle(posedLookup(atlas, {}, [], [camFemur(s)]), s);
      expect(cam).toBeGreaterThan(65);
      expect(cam).toBeLessThan(85);
      // 股関節を動かしても変わらない
      expect(alphaAngle(posedLookup(atlas, {}, [], [camFemur(s, { flexion: 85, internal: 20 })]), s)).toBeCloseTo(cam, 4);
      expect(alphaAngle(posedLookup(atlas, {}, [], [camFemur(s, { cam: 0 })]), s)).toBeCloseTo(alphaAngle(at, s), 6);
    }
  });

  it("in flexion and internal rotation, only the cam hip reaches the rim", () => {
    for (const s of SIDES) {
      expect(clearance(s, 0)).toBeGreaterThan(3);
      expect(clearance(s, 1)).toBeLessThan(1);
    }
  });

  it("the pincer socket covers the head beyond 40 degrees", () => {
    for (const s of SIDES) expect(lateralCenterEdge(posedLookup(atlas, {}, [], [acetabularDysplasia(s, { dysplasia: -14 })]), s)).toBeGreaterThan(40);
  });

  it("the labral anchors stay in the acetabular bone, away from the joint", () => {
    for (const s of SIDES) {
      const c = at(`femoral_head_center_${s}`);
      for (const i of [1, 2, 3]) {
        const [a, b] = [at(`hip_labrum_anchor${i}_${s}`), at(`hip_labrum_anchor${i}_tip_${s}`)];
        for (const t of [0.3, 0.6, 1]) {
          const p = add(scale(a, 1 - t), scale(b, t)) as Vec3;
          expect(insideMesh(geometry(`hip_${s}`), p)).toBe(true);
          expect(distance(p, c)).toBeGreaterThan(27);
        }
      }
    }
  });
});

describe("acetabular labrum", () => {
  it("runs from the top of the rim to the front, so that it can be extended toward the neck", () => {
    for (const s of SIDES) {
      const c = at(`femoral_head_center_${s}`);
      const [top, front] = [at(`hip_labrum1_${s}`), at(`hip_labrum10_${s}`)];
      expect(top[1] - c[1]).toBeGreaterThan(20);
      expect(front[2] - c[2]).toBeGreaterThan(20);
      for (let i = 1; i <= 36; i++) expect(distance(at(`hip_labrum${i}_${s}`), c)).toBeGreaterThan(24);
    }
  });
});
