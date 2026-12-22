import { describe, expect, it } from "vitest";
import { distance } from "../src/vec";
import { limbAxes } from "../src/fracture";
import { toLocal } from "../src/anatomy";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("rotator cuff", () => {
  it("the supraspinatus runs outwards from the fossa to the greater tuberosity without entering bone", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `glenoid_${s}`)!;
      let last = -Infinity;
      for (let i = 1; i <= 10; i++) {
        const p = at(`supraspinatus${i}_${s}`);
        const l = toLocal(f, p)[0];
        expect(l).toBeGreaterThan(last);
        last = l;
        for (const bone of ["scapula", "humerus"]) expect(insideMesh(geometry(`${bone}_${s}`), p), `${bone} ${s} ${i}`).toBe(false);
      }
      expect(distance(at(`supraspinatus10_${s}`), at(`greater_tuberosity_${s}`))).toBeLessThan(12);
    }
  });

  it("the anchors start at the surface and end inside the humeral head, apart from each other", () => {
    for (const s of ["L", "R"] as const) {
      const g = geometry(`humerus_${s}`);
      const tips = ["medial1", "medial2", "lateral1", "lateral2"].map((n) => {
        expect(distanceToSurface(g, at(`cuff_${n}_${s}`)), `${n} ${s}`).toBeLessThan(1);
        const tip = at(`cuff_${n}_tip_${s}`);
        expect(insideMesh(g, tip)).toBe(true);
        expect(distanceToSurface(g, tip), `${n} ${s}`).toBeGreaterThan(2);
        return tip;
      });
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) expect(distance(tips[i], tips[j])).toBeGreaterThan(4);
    }
  });

  it("the subscapularis runs in front of the scapula and head to the lesser tuberosity", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `glenoid_${s}`)!;
      let last = -Infinity;
      for (let i = 1; i <= 10; i++) {
        const p = at(`subscapularis${i}_${s}`);
        const l = toLocal(f, p)[0];
        expect(l).toBeGreaterThan(last);
        last = l;
        for (const bone of ["scapula", "humerus"]) expect(insideMesh(geometry(`${bone}_${s}`), p), `${bone} ${s} ${i}`).toBe(false);
      }
      expect(distanceToSurface(geometry(`humerus_${s}`), at(`subscapularis10_${s}`))).toBeLessThan(5);
      const [head, end] = [toLocal(f, at(`humeral_head_center_${s}`)), toLocal(f, at(`subscapularis10_${s}`))];
      expect(end[0] - head[0]).toBeGreaterThan(10);
      expect(end[2] - head[2]).toBeGreaterThan(10);
    }
  });

  it("the subscapularis anchors stay inside the head, apart from each other", () => {
    for (const s of ["L", "R"] as const) {
      const g = geometry(`humerus_${s}`);
      const tips = [1, 2].map((i) => at(`subscapularis_anchor${i}_tip_${s}`));
      for (const [i, tip] of tips.entries()) {
        expect(distanceToSurface(g, at(`subscapularis_anchor${i + 1}_${s}`))).toBeLessThan(0.5);
        expect(insideMesh(g, tip), `${i} ${s}`).toBe(true);
        expect(distanceToSurface(g, tip), `${i} ${s}`).toBeGreaterThan(2.5);
      }
      expect(distance(tips[0], tips[1])).toBeGreaterThan(6);
    }
  });
});
