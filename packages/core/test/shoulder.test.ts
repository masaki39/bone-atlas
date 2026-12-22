import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { clavicleShaftFracture, fragmentAt, lerpFractures, limbAxes, proximalHumerusFracture } from "../src/fracture";
import { humeralNeckShaftAngle } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import type { FractureSpec } from "../src/scene";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const look = (fractures: FractureSpec[] = []) => posedLookup(atlas, {}, [], fractures);
const SIDES = ["L", "R"] as const;
const p = (id: string, s: string) => atlas.landmark(`${id}_${s}`).position;

describe("proximal humerus", () => {
  it("has a head facing up, medially and backwards, alike on both sides", () => {
    const [l, r] = SIDES.map((s) => humeralNeckShaftAngle(look(), s));
    for (const a of [l, r]) {
      expect(a).toBeGreaterThan(120);
      expect(a).toBeLessThan(145);
    }
    expect(Math.abs(l - r)).toBeLessThan(4);
    for (const s of SIDES) expect(p("humeral_head_apex", s)[2]).toBeLessThan(p("humeral_head_center", s)[2]);
  });

  it("splits into tuberosity, head and shaft, and varus lowers the neck-shaft angle by the same amount", () => {
    for (const s of SIDES) {
      const spec = proximalHumerusFracture(s, { varus: 25, tuberosity: 10, medial: 11, shortening: 5 });
      const f = limbAxes(atlas, spec.bone)!;
      const at = (id: string) => fragmentAt(spec, f, p(id, s));
      expect(["greater_tuberosity", "humeral_head_center", "humeral_shaft_prox"].map(at)).toEqual([0, 1, 2]);
      expect(humeralNeckShaftAngle(look(), s) - humeralNeckShaftAngle(look([spec]), s)).toBeCloseTo(25, -1);
      const move = (id: string) => toLocal(f, look([spec])(`${id}_${s}`)).map((v, i) => v - toLocal(f, p(id, s))[i]);
      expect(move("greater_tuberosity")[2]).toBeLessThan(-5);
      expect(move("humeral_shaft_prox")[0]).toBeLessThan(-5);
      expect(move("humeral_shaft_prox")[2]).toBeGreaterThan(2);
    }
  });

  it("the plate lies below the tuberosity, and the screws reach the fragments without entering the joint", () => {
    for (const s of SIDES) {
      const spec = proximalHumerusFracture(s);
      const f = limbAxes(atlas, spec.bone)!;
      const u = (id: string) => toLocal(f, p(id, s))[1];
      const gap = u("greater_tuberosity") - u("humeral_plate1");
      expect(gap).toBeGreaterThan(11);
      expect(gap).toBeLessThan(20);
      for (const i of [4, 5, 6]) for (const x of ["", "_tip"]) expect(fragmentAt(spec, f, p(`humeral_plate${i}${x}`, s))).toBe(2);
      const radius = atlas.landmark(`humeral_head_center_${s}`).meta!.radius!;
      for (const i of [1, 2, 3, 4, 5, 6]) {
        const tip = p(`humeral_head_screw${i}_tip`, s);
        expect(fragmentAt(spec, f, tip)).toBe(1);
        expect(fragmentAt(spec, f, p(`humeral_head_screw${i}`, s))).not.toBe(2);
        expect(distance(tip, p("humeral_head_center", s))).toBeLessThan(radius - 4);
      }
    }
  });

  it("fixation restores the anatomy", () => {
    const g = look(SCENARIO_BY_ID["proximal-humerus-plating"].after.fractures);
    for (const id of ["greater_tuberosity_L", "humeral_head_apex_L"]) expect(distance(g(id), look()(id))).toBeCloseTo(0, 6);
  });
});

describe("clavicle shaft fracture", () => {
  const M = { shortening: 15, drop: 12, forward: 4, elevation: 6 };

  it("the medial fragment rises about the sternal end, and the shoulder follows the lateral fragment", () => {
    for (const s of SIDES) {
      const spec = clavicleShaftFracture(s, M);
      const f = limbAxes(atlas, `clavicle_${s}`)!;
      const g = look(spec);
      const moved = (id: string) => toLocal(f, g(`${id}_${s}`)).map((v, i) => v - toLocal(f, p(id, s))[i]);
      expect(Math.hypot(...moved("clavicle_medial_end"))).toBeLessThan(2);
      expect(moved("clavicle_plate3")[1]).toBeGreaterThan(4);
      for (const id of ["clavicle_lateral_end", "greater_tuberosity", "humeral_shaft_dist"]) {
        moved(id).forEach((v, i) => expect(v, id).toBeCloseTo([-15, -12, 4][i], 6));
      }
      // 途中の状態でも肩は鎖骨と一緒に動く
      const half = look(lerpFractures([], spec, 0.5));
      expect(distance(half(`clavicle_lateral_end_${s}`), half(`greater_tuberosity_${s}`))).toBeCloseTo(distance(p("clavicle_lateral_end", s), p("greater_tuberosity", s)), 6);
    }
  });

  it("three screws on each side of the fracture, from the superior surface downwards", () => {
    for (const s of SIDES) {
      const [spec] = clavicleShaftFracture(s);
      const f = limbAxes(atlas, spec.bone)!;
      for (const [i, part] of [[1, 0], [2, 0], [3, 0], [5, 1], [6, 1], [7, 1]]) {
        const [a, b] = [p(`clavicle_plate${i}`, s), p(`clavicle_plate${i}_tip`, s)];
        expect([fragmentAt(spec, f, a), fragmentAt(spec, f, b)], `${s}${i}`).toEqual([part, part]);
        expect(a[1] - b[1]).toBeGreaterThan(7);
        expect(a[1] - b[1]).toBeLessThan(20);
      }
    }
  });
});
