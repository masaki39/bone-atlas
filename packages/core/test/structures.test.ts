import { describe, expect, it } from "vitest";
import { SCENARIOS } from "../src/scenarios";
import { levelWeights } from "../src/three/structures";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh, manifest, signedDepth } from "./helpers";

describe("structures", () => {
  it("every structure in the scenarios has a model, in all stages of the scenario", () => {
    const ids = new Set(manifest.structures!.map((s) => s.id));
    for (const sc of SCENARIOS) {
      const wanted = JSON.stringify(sc.after.soft?.structures);
      for (const id of sc.after.soft?.structures ?? []) expect(ids.has(id), id).toBe(true);
      for (const spec of [sc.before, ...(sc.steps ?? [])]) expect(JSON.stringify(spec.soft?.structures), sc.id).toBe(wanted);
    }
  });

  it("the great vessels fork above L5/S1 and the psoas runs beside the bodies", () => {
    const disc = (atlas.point("L5_inf_ant")[1] + atlas.point("S1_sup_ant")[1]) / 2;
    const near = (id: string, y: number) => {
      const p = geometry(id).positions;
      const xs: number[] = [];
      for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1] - y) < 8) xs.push(p[i]);
      return xs;
    };
    for (const id of ["arteries", "veins"]) {
      const xs = near(id, disc);
      expect(Math.min(...xs.filter((x) => x > 0)), id).toBeGreaterThan(8);
      expect(Math.max(...xs.filter((x) => x < 0)), id).toBeLessThan(-8);
    }
    expect(Math.min(...near("psoas_L", atlas.point("L4_body_center")[1]))).toBeGreaterThan(10);
    expect(Math.max(...near("psoas_R", atlas.point("L4_body_center")[1]))).toBeLessThan(-10);
  });

  it("weights add up to one and move smoothly from body to body", () => {
    const ys = [100, 60, 20];
    for (let y = 130; y > -20; y -= 3) expect(levelWeights(ys, y).reduce((s, [, w]) => s + w, 0)).toBeCloseTo(1);
    expect(levelWeights(ys, 130)).toEqual([[0, 1]]);
    expect(levelWeights(ys, 80).map(([i, w]) => [i, +w.toFixed(3)])).toEqual([[0, 0.5], [1, 0.5]]);
    expect(levelWeights(ys, 0)).toEqual([[2, 1]]);
  });
});

describe("screw trajectories", () => {
  const at = (a: Vec3, b: Vec3, t: number): Vec3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Vec3;
  for (const bone of ["C2", "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12", "L1", "L2", "L3", "L4", "L5", "S1", "iliac"]) {
    it(`${bone}: the shaft stays inside the bone by the recorded clearance`, () => {
      for (const side of ["L", "R"]) {
        const [e, t] = [atlas.landmark(`${bone}_screw_entry_${side}`), atlas.landmark(`${bone}_screw_tip_${side}`)];
        const g = geometry(e.bone);
        const len = Math.hypot(...e.position.map((x, i) => x - t.position[i]));
        const room = e.meta!.clearance;
        expect(room).toBeGreaterThan(2.3);
        for (let d = 6; d <= len; d += 4) {
          const p = at(e.position, t.position, d / len);
          expect(insideMesh(g, p), `${side} ${d}`).toBe(true);
          expect(signedDepth(g, p), `${side} ${d}`).toBeGreaterThan(room - 0.5);
        }
      }
    });
  }

  it("the iliac screws enter where the ilium is most prominent posteriorly", () => {
    for (const s of ["L", "R"]) expect(Math.abs(atlas.point(`iliac_screw_entry_${s}`)[1] - atlas.point(`PSIS_${s}`)[1])).toBeLessThan(6);
  });
});
