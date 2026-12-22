import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { distalRadiusFracture, fragmentAt, limbAxes, moveFragment, scaphoidWaistFracture } from "../src/fracture";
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

describe("scaphoid waist fracture", () => {
  it("the distal pole flexes and the proximal pole stays in place", () => {
    for (const s of ["L", "R"] as const) {
      const spec = scaphoidWaistFracture(s, { flexion: 25, gap: 1.5 });
      const f = limbAxes(atlas, spec.bone)!;
      const [rest, broken] = [posedLookup(atlas, {}), posedLookup(atlas, {}, [], [spec])];
      const [entry, tip] = [`scaphoid_screw_entry_${s}`, `scaphoid_screw_tip_${s}`];
      expect([entry, tip].map((id) => fragmentAt(spec, f, atlas.landmark(id).position))).toEqual([0, 1]);
      broken(tip).forEach((v, i) => expect(v).toBeCloseTo(rest(tip)[i], 6));
      // 遠位の骨片の長軸が掌側へ約 25° 倒れ、骨折部は背側が開いて掌側は開かない
      const n = spec.fragments[0].planes[0].n;
      const at = (p: Local) => moveFragment(spec.fragments[0], f, fromLocal(f, p));
      const [c, d] = [at([0, 0, 0]), at(n)].map((p) => toLocal(f, p));
      const axis = d.map((v, i) => v - c[i]);
      expect(axis[2], s).toBeGreaterThan(n[2] + 0.3);
      expect((Math.acos(axis.reduce((sum, v, i) => sum + v * n[i], 0)) * 180) / Math.PI).toBeCloseTo(25, 0);
      const opening = (p: Local) => toLocal(f, at(p)).reduce((sum, v, i) => sum + (v - p[i]) * n[i], 0);
      expect(opening([-3, -54, 1])).toBeGreaterThan(opening([-7.5, -54, 12]) + 3);
    }
  });

  it("the screw is long, crosses the waist and stays inside the bone", () => {
    for (const s of ["L", "R"]) {
      const [entry, tip] = [atlas.landmark(`scaphoid_screw_entry_${s}`), atlas.landmark(`scaphoid_screw_tip_${s}`)];
      const length = Math.hypot(...entry.position.map((v, i) => v - tip.position[i]));
      expect(length).toBeGreaterThan(16);
      expect(length).toBeLessThan(26);
      expect(entry.meta!.clearance as number).toBeGreaterThan(1.8); // 太い方のねじの半径
    }
  });
});
