import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { distalRadiusFracture, fragmentAt, limbAxes } from "../src/fracture";
import { distalRadius } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import type { FractureSpec } from "../src/scene";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const look = (fractures: FractureSpec[] = []) => posedLookup(atlas, {}, [], fractures);
const SIDES = ["L", "R"] as const;

describe("distal radius", () => {
  it("measures close to the published normal values on both sides", () => {
    for (const s of SIDES) {
      const d = distalRadius(look(), s);
      expect(d.inclination).toBeGreaterThan(19);
      expect(d.inclination).toBeLessThan(25);
      expect(d.tilt).toBeGreaterThan(6);
      expect(d.tilt).toBeLessThan(16);
      expect(Math.abs(d.variance)).toBeLessThan(2.3);
    }
  });

  it("local axes point lateral, proximal and volar on both sides", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      expect(f.left[0] * (s === "L" ? 1 : -1)).toBeGreaterThan(0.9);
      expect(f.up[1]).toBeGreaterThan(0.9);
      expect(f.ant[2]).toBeGreaterThan(0.9);
      expect(limbAxes(atlas, `lunate_${s}`)).toEqual(f);
    }
  });

  it("the fracture tilts the joint dorsally, shortens the radius, and carries every hand bone", () => {
    for (const s of SIDES) {
      const fractures = distalRadiusFracture(s, { dorsal: 32, radial: 8, shift: 3, shortening: 2 });
      const d = distalRadius(look(fractures), s);
      expect(d.tilt).toBeLessThan(-10);
      expect(d.inclination).toBeLessThan(18);
      expect(d.variance).toBeGreaterThan(distalRadius(look(), s).variance + 1);
      const hand = atlas.manifest.bones.filter((b) => b.group === "hand" && b.side === s).map((b) => b.id);
      expect(hand.length).toBe(18);
      expect(fractures.map((x) => x.bone).sort()).toEqual([`radius_${s}`, ...hand].sort());
      const f = limbAxes(atlas, `radius_${s}`)!;
      const id = `metacarpal3_head_${s}`;
      expect(toLocal(f, look(fractures)(id))[2]).toBeLessThan(toLocal(f, look()(id))[2] - 20);
    }
  });

  it("the plate spans the fracture and its distal screws stop short of the dorsal cortex and the joint", () => {
    for (const s of SIDES) {
      const spec = distalRadiusFracture(s)[0];
      const f = limbAxes(atlas, spec.bone)!;
      const p = (id: string) => atlas.landmark(`${id}_${s}`).position;
      for (const i of [1, 2, 3]) for (const x of ["", "_tip"]) expect(fragmentAt(spec, f, p(`volar_plate${i}${x}`))).toBe(0);
      const joint = toLocal(f, p("radial_volar_rim"))[1];
      for (const i of [1, 2, 3, 4]) {
        for (const x of ["", "_tip"]) expect(fragmentAt(spec, f, p(`volar_peg${i}${x}`))).toBe(1);
        expect(toLocal(f, p(`volar_peg${i}`))[1]).toBeGreaterThan(joint + 4);
        expect(distance(p(`volar_peg${i}`), p(`volar_peg${i}_tip`))).toBeGreaterThan(8);
      }
    }
  });

  it("fixation restores the anatomy", () => {
    const g = look(SCENARIO_BY_ID["volar-plating"].after.fractures);
    expect(distance(g("radial_styloid_L"), look()("radial_styloid_L"))).toBeCloseTo(0, 6);
  });
});
