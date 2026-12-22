import { describe, expect, it } from "vitest";
import { fracturedPoint, limbAxes, thumbUlnarOpening } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance, dot, sub } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("ulnar collateral ligament of the thumb", () => {
  it("runs on the index side, from dorsal on the metacarpal to volar on the phalanx", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `thumbAxis_${s}`)!;
      const index = sub(at(`metacarpal3_head_${s}`), f.origin);
      expect(dot(index, f.left)).toBeLessThan(0);
      for (const key of ["upper", "lower"]) {
        const [a, b] = [at(`thumb_ucl_${key}1_${s}`), at(`thumb_ucl_${key}8_${s}`)];
        expect(distanceToSurface(geometry(`metacarpal1_${s}`), a)).toBeLessThan(0.5);
        expect(distanceToSurface(geometry(`finger1_${s}`), b)).toBeLessThan(0.5);
        expect(dot(sub(b, a), f.ant)).toBeGreaterThan(2);
        expect(dot(sub(b, a), f.up)).toBeLessThan(-5);
        expect(distance(a, b)).toBeLessThan(14);
      }
    }
  });

  it("the anchor stays inside the proximal phalanx", () => {
    for (const s of SIDES) {
      const [a, b] = [at(`thumb_ucl_anchor_${s}`), at(`thumb_ucl_anchor_tip_${s}`)];
      for (const t of [0.4, 0.7, 1]) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        expect(insideMesh(geometry(`finger1_${s}`), p)).toBe(true);
        expect(distanceToSurface(geometry(`finger1_${s}`), p), `${s} ${t}`).toBeGreaterThan(0.9);
      }
    }
  });

  it("the tear opens the index side without driving the phalanx into the metacarpal", () => {
    for (const s of SIDES) {
      const specs = [thumbUlnarOpening(s, 35)];
      const move = (p: Vec3) => fracturedPoint(specs, atlas, `finger1_${s}`, p);
      const [a, b] = [at(`thumb_ucl_upper1_${s}`), at(`thumb_ucl_upper8_${s}`)];
      expect(distance(a, move(b)) - distance(a, b)).toBeGreaterThan(3);
      const mc = geometry(`metacarpal1_${s}`);
      const pos = geometry(`finger1_${s}`).positions;
      let worst = 0;
      for (let i = 0; i < pos.length; i += 3) {
        const p = move([pos[i], pos[i + 1], pos[i + 2]]);
        if (insideMesh(mc, p)) worst = Math.max(worst, distanceToSurface(mc, p));
      }
      expect(worst).toBeLessThan(1);
    }
  });
});
