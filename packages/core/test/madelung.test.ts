import { describe, expect, it } from "vitest";
import { bendPoint, DOME, fractureAxes, fracturedPoint, MADELUNG, madelung } from "../src/fracture";
import { distalRadius } from "../src/measures";
import type { PointLookup, Vec3 } from "../src/types";
import { sub, dot } from "../src/vec";
import { atlas } from "./helpers";

const lookup = (specs: ReturnType<typeof madelung>): PointLookup => (id) => {
  const l = atlas.landmark(id);
  return fracturedPoint(specs, atlas, l.bone, l.position);
};
const rest: PointLookup = (id) => atlas.landmark(id).position;

describe("Madelung deformity", () => {
  it("tilts the joint surface to the ulnar and palmar side on both sides alike", () => {
    for (const s of ["L", "R"] as const) {
      const [before, after] = [distalRadius(rest, s), distalRadius(lookup(madelung(s)), s)];
      expect(after.inclination).toBeGreaterThan(33);
      expect(after.inclination - before.inclination).toBeGreaterThan(12);
      expect(after.tilt - before.tilt).toBeGreaterThan(10);
    }
  });

  it("the dome osteotomy restores the ulnar tilt by the turned angle", () => {
    const [before, after] = [null, 12].map((x) => distalRadius(lookup(madelung("L", x)), "L"));
    expect(before.inclination - after.inclination).toBeGreaterThan(10);
    expect(before.inclination - after.inclination).toBeLessThan(14);
  });

  it("leaves the shaft and the radial side alone", () => {
    const spec = madelung("L")[0];
    const f = fractureAxes(atlas, spec)!;
    for (const id of ["radial_shaft_prox_L", "radial_shaft_dist_L"]) {
      const p = atlas.landmark(id).position;
      expect(Math.hypot(...sub(bendPoint(spec, f, p), p))).toBeLessThan(0.5);
    }
  });

  it("the wires cross the dome and hold both fragments", () => {
    for (const s of ["L", "R"] as const) {
      const spec = madelung(s, 12)[0];
      const f = fractureAxes(atlas, spec)!;
      const inDome = (p: Vec3) => Math.hypot(dot(sub(p, f.origin), f.left) - DOME.center[0], dot(sub(p, f.origin), f.up) - DOME.center[1]) < DOME.radius;
      for (const i of [1, 2]) {
        const [entry, tip] = ["", "_tip"].map((x) => atlas.landmark(`madelung_pin${i}${x}_${s}`));
        expect((entry.meta as { clearance: number }).clearance).toBeGreaterThan(1.1);
        expect(inDome(bendPoint(spec, f, tip.position))).toBe(false);
        expect(dot(sub(bendPoint(spec, f, tip.position), f.origin), f.up)).toBeGreaterThan(MADELUNG.from - 12);
        expect(dot(sub(bendPoint(spec, f, entry.position), f.origin), f.up)).toBeLessThan(DOME.center[1]);
      }
    }
  });
});
