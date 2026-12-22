import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const path = (key: string, n: number, s: string) => Array.from({ length: n }, (_, i) => at(`${key}${i + 1}_${s}`));
const dist = (a: Vec3, b: Vec3) => Math.hypot(...a.map((v, i) => v - b[i]));

describe("cubital tunnel", () => {
  it("both courses of the ulnar nerve stay outside the bones", () => {
    for (const s of SIDES) {
      for (const p of [...path("ulnar_nerve", 11, s), ...path("ulnar_nerve_front", 11, s)]) {
        for (const b of ["humerus", "ulna", "radius"]) {
          expect(insideMesh(geometry(`${b}_${s}`), p)).toBe(false);
          expect(distanceToSurface(geometry(`${b}_${s}`), p)).toBeGreaterThan(1.8);
        }
      }
    }
  });

  it("the nerve runs behind the medial epicondyle and, after transposition, in front of it", () => {
    for (const s of SIDES) {
      const z = at(`humeral_epicondyle_medial_${s}`)[2];
      expect(at(`ulnar_nerve5_${s}`)[2]).toBeLessThan(z - 8);
      expect(at(`ulnar_nerve_front5_${s}`)[2]).toBeGreaterThan(z + 5);
      expect(dist(at(`ulnar_nerve1_${s}`), at(`ulnar_nerve_front1_${s}`))).toBeLessThan(0.1);
      expect(dist(at(`ulnar_nerve11_${s}`), at(`ulnar_nerve_front11_${s}`))).toBeLessThan(0.1);
    }
  });

  it("the Osborne ligament goes from the epicondyle to the olecranon and passes over the nerve", () => {
    for (const s of SIDES) {
      const nerve = path("ulnar_nerve", 11, s);
      for (const edge of ["upper", "lower"]) {
        const line = path(`osborne_${edge}`, 8, s);
        expect(distanceToSurface(geometry(`humerus_${s}`), line[0])).toBeLessThan(0.2);
        expect(distanceToSurface(geometry(`ulna_${s}`), line[7])).toBeLessThan(0.2);
        // 神経と同じ高さで比べると、まん中のどこかで神経の後ろ内側へ太さの分だけ離れて通る
        const out: Vec3 = [s === "L" ? -0.507 : 0.507, 0, -0.862];
        const nerveAt = (y: number): Vec3 => {
          const i = nerve.findIndex((q, k) => k > 0 && q[1] <= y);
          const [a, b] = [nerve[i - 1], nerve[i]];
          const t = (a[1] - y) / (a[1] - b[1]);
          return a.map((v, k) => v + (b[k] - v) * t) as Vec3;
        };
        const over = line.map((p) => ({ d: dist(p, nerveAt(p[1])), side: nerveAt(p[1]).reduce((sum, v, k) => sum + (p[k] - v) * out[k], 0) })).reduce((a, b) => (b.d < a.d ? b : a));
        expect(over.side).toBeGreaterThan(1.5);
        for (const p of line) for (const q of nerve) expect(dist(p, q)).toBeGreaterThan(1.7);
      }
    }
  });
});
