import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { DISTAL_PHYSIS, distalRadiusPhysealFracture, fragmentAt, limbAxes } from "../src/fracture";
import { distalRadius } from "../src/measures";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const look = (fractures = distalRadiusPhysealFracture("L")) => posedLookup(atlas, {}, [], fractures);

describe("distal radial physeal fracture", () => {
  it("the dorsal metaphyseal corner stays with the epiphysis, the volar one with the shaft", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      const [spec] = distalRadiusPhysealFracture(s);
      const part = (p: Local) => fragmentAt(spec, f, fromLocal(f, p));
      const above = DISTAL_PHYSIS.level + 5;
      expect(part([0, above, -5])).toBe(1);
      expect(part([0, above, 9])).toBe(0);
      expect(part([0, 0, -5])).toBe(0);
      expect(part([0, DISTAL_PHYSIS.level - 2, 9])).toBe(1);
    }
  });

  it("the joint tilts dorsally by the given angle and the hand follows", () => {
    for (const s of SIDES) {
      const [a, b] = [look(distalRadiusPhysealFracture(s)), look(distalRadiusPhysealFracture(s, { dorsal: 23, shift: 8 }))];
      expect(distalRadius(a, s).tilt - distalRadius(b, s).tilt).toBeCloseTo(23, 0);
      const f = limbAxes(atlas, `radius_${s}`)!;
      const id = `metacarpal3_head_${s}`;
      expect(toLocal(f, b(id))[2]).toBeLessThan(toLocal(f, a(id))[2] - 20);
    }
  });

  it("the wires start distal to the growth plate, end beyond the fracture, and do not touch each other", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      const at = (i: number, tip = "") => atlas.landmark(`radius_physis_pin${i}${tip}_${s}`).position;
      for (const i of [1, 2]) {
        expect(toLocal(f, at(i))[1]).toBeLessThan(DISTAL_PHYSIS.level - DISTAL_PHYSIS.thickness - 2);
        expect(toLocal(f, at(i, "_tip"))[1]).toBeGreaterThan(DISTAL_PHYSIS.level + 8);
        expect(atlas.landmark(`radius_physis_pin${i}_${s}`).meta!.clearance as number).toBeGreaterThan(1.6);
        const p = at(i).map((v, k) => (v + at(i, "_tip")[k]) / 2) as Local;
        expect(insideMesh(geometry(`radius_${s}`), p)).toBe(true);
      }
      // 骨折の面で 5 mm 以上離れ、途中で交差しない
      const along = (i: number, t: number) => at(i).map((v, k) => v + (at(i, "_tip")[k] - v) * t) as Local;
      const steps = Array.from({ length: 41 }, (_, i) => i / 40);
      const nearest = Math.min(...steps.flatMap((t) => steps.map((u) => distance(along(1, t), along(2, u)))));
      expect(nearest).toBeGreaterThan(3);
      const cross = (i: number) => {
        const [a, b] = [toLocal(f, at(i)), toLocal(f, at(i, "_tip"))];
        return a[0] + ((b[0] - a[0]) * (DISTAL_PHYSIS.level - a[1])) / (b[1] - a[1]);
      };
      expect(cross(2) - cross(1)).toBeGreaterThan(5);
    }
  });
});
