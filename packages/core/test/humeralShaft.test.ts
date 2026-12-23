import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fragmentAt, humeralShaftFracture, limbAxes } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const nerve = (s: string, key = "radial_nerve") => Array.from({ length: 14 }, (_, i) => at(`${key}${i + 1}_${s}`));

describe("humeral shaft fracture and the radial nerve", () => {
  it("the nerve winds behind the bone from medial to lateral at the measured levels, then runs in front of the lateral epicondyle", () => {
    for (const s of SIDES) {
      const k = s === "L" ? 1 : -1;
      const y = Array.from(geometry(`humerus_${s}`).positions).filter((_, i) => i % 3 === 1);
      const [top, low] = [Math.max(...y), Math.min(...y)];
      const p = nerve(s);
      const share = (i: number) => (top - p[i][1]) / (top - low);
      expect(share(3)).toBeCloseTo(0.403, 1);
      expect(share(7)).toBeCloseTo(0.573, 1);
      const behind = atlas.landmark(`humeral_shaft_plate3_${s}`).position;
      expect(p[4][2]).toBeLessThan(behind[2]);
      expect((p[7][0] - p[3][0]) * k).toBeGreaterThan(12);
      const lateral = at(`humeral_epicondyle_lateral_${s}`);
      expect(p[12][2]).toBeGreaterThan(lateral[2] + 10);
      for (const q of [...p, ...nerve(s, "radial_nerve_over")]) {
        expect(insideMesh(geometry(`humerus_${s}`), q)).toBe(false);
        expect(distanceToSurface(geometry(`humerus_${s}`), q)).toBeGreaterThan(1.5);
      }
    }
  });

  it("the fracture lies in the distal third, with the tip of the lower fragment lateral, beside the nerve", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `humerus_${s}`)!;
      const spec = humeralShaftFracture(s)[0];
      const frag = (p: Vec3) => fragmentAt(spec, f, p);
      expect(frag(at(`humeral_shaft_plate4_${s}`))).toBe(0);
      expect(frag(at(`humeral_shaft_plate7_${s}`))).toBe(1);
      const parts = nerve(s).map(frag);
      const cross = parts.indexOf(1);
      expect(parts.slice(cross).every((x) => x === 1)).toBe(true);
      expect(cross).toBeGreaterThanOrEqual(6);
      expect(cross).toBeLessThanOrEqual(8);
      expect(toLocal(f, nerve(s)[cross])[0]).toBeGreaterThan(toLocal(f, nerve(s)[3])[0]);
    }
  });

  it("four plate screws hold each fragment and cross both cortices, and the nerve passes over the plate", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `humerus_${s}`)!;
      const spec = humeralShaftFracture(s)[0];
      const g = geometry(`humerus_${s}`);
      for (const [ids, part] of [[[1, 2, 3, 4], 0], [[7, 8, 9, 10], 1]] as const)
        for (const i of ids) {
          const [p, tip] = [at(`humeral_shaft_plate${i}_${s}`), at(`humeral_shaft_plate${i}_tip_${s}`)];
          expect(fragmentAt(spec, f, p)).toBe(part);
          expect(fragmentAt(spec, f, tip), `${s} ${i}`).toBe(part);
          expect(distanceToSurface(g, tip)).toBeLessThan(0.5);
          expect(insideMesh(g, p.map((v, j) => (v + tip[j]) / 2) as Vec3), `${s} ${i}`).toBe(true);
        }
      const [low, over] = [nerve(s), nerve(s, "radial_nerve_over")];
      expect(over[5][2]).toBeLessThan(low[5][2] - 3);
      expect(over[11]).toEqual(low[11]);
    }
  });

  it("the plating starts from the injured state", () => {
    const [a, b] = ["humeral-shaft-fracture", "humeral-shaft-plating"].map((id) => SCENARIOS.find((x) => x.id === id)!);
    expect(b.before).toEqual(a.after);
    expect(b.after!.fractures).toEqual(b.steps![0].fractures);
  });
});
