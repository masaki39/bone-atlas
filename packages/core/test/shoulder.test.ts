import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fragmentAt, limbAxes, proximalHumerusFracture } from "../src/fracture";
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
