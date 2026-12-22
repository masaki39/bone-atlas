import { describe, expect, it } from "vitest";
import { supracondylarFracture } from "../src/fracture";
import type { FractureSpec } from "../src/scene";
import { SCENARIOS } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
/** 上腕骨の前面の線が、小頭の中心より何 mm 前を通るか */
const ahead = (fractures: FractureSpec[], s: "L" | "R") => {
  const g = posedLookup(atlas, {}, [], fractures);
  const [a, b, c] = [g(`humeral_front1_${s}`), g(`humeral_front2_${s}`), g(`capitellum_center_${s}`)];
  return b[2] + ((b[2] - a[2]) / (b[1] - a[1])) * (c[1] - b[1]) - c[2];
};

describe("supracondylar fracture", () => {
  it("the anterior humeral line crosses the middle third of the capitellum, and passes in front after the fracture", () => {
    for (const s of SIDES) {
      const r = atlas.landmark(`capitellum_center_${s}`).meta!.radius;
      expect(Math.abs(ahead([], s))).toBeLessThan(r / 3);
      expect(ahead(supracondylarFracture(s, { back: 14, medial: 6, up: 7, extend: 18 }), s)).toBeGreaterThan(r);
    }
  });

  it("the wires stay inside the bone and spread at the fracture", () => {
    for (const s of SIDES) {
      const cross: number[] = [];
      for (const i of [1, 2, 3]) {
        const [a, b] = ["", "_tip"].map((x) => atlas.landmark(`supracondylar_pin${i}${x}_${s}`));
        expect(a.meta!.clearance, `${i}${s}`).toBeGreaterThan(0.9);
        for (const t of [0.2, 0.4, 0.6, 0.8]) expect(insideMesh(geometry(`humerus_${s}`), a.position.map((x, j) => x + (b.position[j] - x) * t) as [number, number, number])).toBe(true);
        const mid = atlas.landmark(`humeral_epicondyle_lateral_${s}`).position[1] + 16;
        const t = (mid - a.position[1]) / (b.position[1] - a.position[1]);
        cross.push(Math.abs(a.position[0] + (b.position[0] - a.position[0]) * t));
      }
      expect(Math.max(...cross) - Math.min(...cross)).toBeGreaterThan(12);
    }
  });

  it("the scenario is reduced before the wires go in", () => {
    const s = SCENARIOS.find((x) => x.id === "supracondylar-pinning")!;
    expect(s.after.fractures).toBeUndefined();
    expect(s.after.implants).toHaveLength(3);
  });
});
