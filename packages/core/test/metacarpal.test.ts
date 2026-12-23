import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fracturedPoint, fragmentAt, limbAxes, metacarpalNeckFracture, metacarpalShaftFracture } from "../src/fracture";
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

describe("第4中手骨骨幹部骨折", () => {
  it.each(["L", "R"] as const)("回旋すると指先が小指の側へ寄り、短くなる。スクリューは骨折の上下に 3 本ずつ入る (%s)", (s) => {
    const specs = metacarpalShaftFracture(s, { angulation: 20, rotation: 20, shortening: 4 });
    const at = (id: string, fractures = specs) => {
      const l = atlas.landmark(`${id}_${s}`);
      return fracturedPoint(fractures, atlas, l.bone, l.position);
    };
    const f = limbAxes(atlas, `metacarpal4Axis_${s}`)!;
    const moved = (id: string) => {
      const [p, q] = [at(id), at(id, metacarpalShaftFracture(s))];
      return [f.left, f.up].map((e) => p.reduce((sum, v, i) => sum + (v - q[i]) * e[i], 0));
    };
    expect(moved("metacarpal4_head")[1]).toBeGreaterThan(3);
    expect(moved("finger4_pip")[0]).toBeLessThan(-2);
    const plate = metacarpalShaftFracture(s)[0];
    const parts = [1, 2, 3, 4, 5, 6].map((i) => ["", "_tip"].map((x) => fragmentAt(plate, f, atlas.landmark(`metacarpal4_plate${i}${x}_${s}`).position)));
    expect(parts).toEqual([[1, 1], [1, 1], [1, 1], [0, 0], [0, 0], [0, 0]]);
  });
});
