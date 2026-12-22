import { describe, expect, it } from "vitest";
import { elbowDislocation, fractureAxes, fragmentAt, moveFragment } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const along = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec3;

describe("elbow dislocation", () => {
  it("the forearm goes backward and outward, clear of the humerus", () => {
    for (const s of SIDES) {
      const [ulna, radius] = elbowDislocation(s);
      const f = fractureAxes(atlas, ulna)!;
      const out = s === "L" ? 1 : -1;
      const notch = at(`trochlear_notch_${s}`);
      const moved = moveFragment(ulna.fragments[0], f, notch);
      expect(moved[2]).toBeLessThan(notch[2] - 20);
      expect((moved[0] - notch[0]) * out).toBeGreaterThan(3);
      for (const [spec, id] of [[ulna, "olecranon_tip"], [ulna, "trochlear_notch"], [radius, "radial_head_center"], [radius, "radial_neck_axis"]] as const) {
        expect(insideMesh(geometry(`humerus_${s}`), moveFragment(spec.fragments[0], f, at(`${id}_${s}`)))).toBe(false);
      }
    }
  });

  it("in the triad, the coronoid tip and the front of the radial head stay in front", () => {
    for (const s of SIDES) {
      const [ulna, radius] = elbowDislocation(s, { triad: true });
      const f = fractureAxes(atlas, ulna)!;
      const tip = at(`coronoid_screw_tip_${s}`);
      expect(fragmentAt(ulna, f, tip)).toBe(0);
      expect(moveFragment(ulna.fragments[0], f, tip)[2]).toBeGreaterThan(tip[2]);
      expect(fragmentAt(radius, f, at(`radial_head_screw1_entry_${s}`))).toBe(0);
      expect(fragmentAt(radius, f, at(`radial_neck_axis_${s}`))).toBe(1);
      expect(fragmentAt(ulna, f, at(`olecranon_tip_${s}`))).toBe(1);
    }
  });

  it("the coronoid screw and the ligament anchor stay in the bone", () => {
    for (const s of SIDES) {
      const spec = elbowDislocation(s, { triad: true, amount: 0 })[0];
      const f = fractureAxes(atlas, spec)!;
      const [a, b] = [at(`coronoid_screw_entry_${s}`), at(`coronoid_screw_tip_${s}`)];
      expect([fragmentAt(spec, f, a), fragmentAt(spec, f, b)]).toEqual([1, 0]);
      for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        expect(insideMesh(geometry(`ulna_${s}`), along(a, b, t))).toBe(true);
        expect(distanceToSurface(geometry(`ulna_${s}`), along(a, b, t))).toBeGreaterThan(1.2);
      }
      const [p, q] = [at(`elbow_lucl_anchor_${s}`), at(`elbow_lucl_anchor_tip_${s}`)];
      for (const t of [0.4, 0.7, 1]) {
        expect(insideMesh(geometry(`humerus_${s}`), along(p, q, t))).toBe(true);
        expect(distanceToSurface(geometry(`humerus_${s}`), along(p, q, t))).toBeGreaterThan(1.9);
      }
    }
  });
});
