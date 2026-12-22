import { describe, expect, it } from "vitest";
import { fracturedPoint, scapholunateDissociation } from "../src/fracture";
import { scapholunate } from "../src/measures";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const MOVE = { flexion: 20, extension: 15, gap: 3 };
const between = (a: Vec3, b: Vec3, t: number) => a.map((x, k) => x + (b[k] - x) * t) as Vec3;

describe("scapholunate ligament", () => {
  it("the angle and gap are normal at rest and abnormal after the dissociation", () => {
    for (const s of SIDES) {
      const rest = scapholunate(at, s);
      expect(rest.angle).toBeGreaterThan(30);
      expect(rest.angle).toBeLessThan(60);
      expect(rest.gap).toBeLessThan(3);
      const torn = scapholunate(posedLookup(atlas, {}, [], scapholunateDissociation(s, MOVE)), s);
      expect(torn.angle - rest.angle).toBeCloseTo(35, 0);
      expect(torn.gap).toBeGreaterThan(3);
      expect(torn.gap).toBeLessThan(6);
    }
  });

  it("the displaced bones barely overlap their neighbours", () => {
    for (const s of SIDES) {
      const specs = scapholunateDissociation(s, MOVE);
      for (const [bone, others] of [["scaphoid", ["radius", "capitate", "trapezium"]], ["lunate", ["radius", "capitate", "triquetrum"]]] as const) {
        const pos = geometry(`${bone}_${s}`).positions;
        for (let i = 0; i < pos.length; i += 3) {
          const p = fracturedPoint(specs, atlas, `${bone}_${s}`, [pos[i], pos[i + 1], pos[i + 2]]);
          for (const b of others) if (insideMesh(geometry(`${b}_${s}`), p)) expect(distanceToSurface(geometry(`${b}_${s}`), p), `${bone} ${b} ${s}`).toBeLessThan(1.3);
        }
      }
    }
  });

  it("the wires run from the scaphoid into the lunate and capitate, clear of the radius and trapezium", () => {
    for (const s of SIDES) for (const [i, target] of [[1, "lunate"], [2, "capitate"]] as const) {
      const [a, b] = [at(`sl_wire${i}_${s}`), at(`sl_wire${i}_tip_${s}`)];
      const line = Array.from({ length: 41 }, (_, k) => between(a, b, k / 40));
      expect(line.some((p) => insideMesh(geometry(`scaphoid_${s}`), p))).toBe(true);
      expect(insideMesh(geometry(`${target}_${s}`), b)).toBe(true);
      expect(distanceToSurface(geometry(`${target}_${s}`), b)).toBeGreaterThan(1);
      for (const p of line) for (const bone of ["radius", "trapezium"]) expect(insideMesh(geometry(`${bone}_${s}`), p), `wire ${i} ${bone} ${s}`).toBe(false);
    }
  });

  it("the anchor stays inside the scaphoid", () => {
    for (const s of SIDES) for (const t of [0.4, 0.7, 1]) {
      const p = between(at(`sl_anchor_${s}`), at(`sl_anchor_tip_${s}`), t);
      expect(insideMesh(geometry(`scaphoid_${s}`), p)).toBe(true);
      expect(distanceToSurface(geometry(`scaphoid_${s}`), p), `${s} ${t}`).toBeGreaterThan(0.9);
    }
  });
});
