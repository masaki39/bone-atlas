import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { limbAxes, metacarpalNeckFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("fifth metacarpal neck fracture", () => {
  it("tips the head towards the palm on both sides and leaves the shaft in place", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `metacarpal5Axis_${s}`)!;
      expect(f.ant[2]).toBeGreaterThan(0.8);
      const get = posedLookup(atlas, {}, [], metacarpalNeckFracture(s, { angulation: 45 }));
      const head = toLocal(f, get(`metacarpal5_head_${s}`));
      expect(head[2]).toBeGreaterThan(3);
      expect(head[1]).toBeGreaterThan(3);
      get(`metacarpal5_screw_tip_${s}`).forEach((x, i) => expect(x).toBeCloseTo(at(`metacarpal5_screw_tip_${s}`)[i], 5));
    }
  });

  it("the reduced fracture leaves the bones where they were", () => {
    const get = posedLookup(atlas, {}, [], metacarpalNeckFracture("R"));
    get("metacarpal5_head_R").forEach((x, i) => expect(x).toBeCloseTo(at("metacarpal5_head_R")[i], 5));
  });

  it("the screw stays inside the bone, enters behind the centre of the head and crosses the fracture", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `metacarpal5Axis_${s}`)!;
      const [p, q] = [at(`metacarpal5_screw_entry_${s}`), at(`metacarpal5_screw_tip_${s}`)];
      expect(atlas.landmark(`metacarpal5_screw_entry_${s}`).meta!.clearance).toBeGreaterThan(1.8);
      for (let t = 0; t <= 1; t += 0.1) expect(insideMesh(geometry(`metacarpal5_${s}`), p.map((x, i) => x + (q[i] - x) * t) as Vec3), `${s} ${t}`).toBe(true);
      expect(toLocal(f, p)[2]).toBeLessThan(0);
      expect(toLocal(f, p)[1]).toBeLessThan(9 - 8);
      expect(toLocal(f, q)[1]).toBeGreaterThan(9 + 20);
    }
  });
});
