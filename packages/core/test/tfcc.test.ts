import { describe, expect, it } from "vitest";
import { fracturedPoint, limbAxes, ulnarHeadSubluxation } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance, dot, sub } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const mix = (a: Vec3, b: Vec3, t: number) => a.map((x, k) => x + (b[k] - x) * t) as Vec3;

describe("triangular fibrocartilage", () => {
  it("lies between the ulnar head and the carpal bones, narrowing from the radius to the fovea", () => {
    for (const s of SIDES) {
      const width = (i: number) => distance(at(`tfcc_upper${i}_${s}`), at(`tfcc_lower${i}_${s}`));
      expect(width(1)).toBeGreaterThan(width(8) * 2);
      for (let i = 1; i <= 8; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const p = mix(at(`tfcc_upper${i}_${s}`), at(`tfcc_lower${i}_${s}`), t);
        for (const bone of ["ulna", "lunate", "triquetrum"]) expect(insideMesh(geometry(`${bone}_${s}`), p), `${bone} ${s} ${i} ${t}`).toBe(false);
      }
      expect(distanceToSurface(geometry(`radius_${s}`), at(`tfcc_upper1_${s}`))).toBeLessThan(2);
      expect(distanceToSurface(geometry(`ulna_${s}`), mix(at(`tfcc_upper8_${s}`), at(`tfcc_lower8_${s}`), 0.5))).toBeLessThan(1.5);
    }
  });

  it("the tunnel runs through the ulna to the fovea, beside the styloid", () => {
    for (const s of SIDES) {
      const [a, b] = [at(`tfcc_tunnel_${s}`), at(`tfcc_tunnel_tip_${s}`)];
      for (const t of [0.15, 0.4, 0.6, 0.85]) expect(insideMesh(geometry(`ulna_${s}`), mix(a, b, t)), `${s} ${t}`).toBe(true);
      expect(distanceToSurface(geometry(`ulna_${s}`), mix(a, b, 0.5))).toBeGreaterThan(1.5);
      expect(distance(b, at(`ulnar_styloid_${s}`))).toBeLessThan(9);
    }
  });

  it("the ulnar head rides 5 mm backwards without entering the radius", () => {
    for (const s of SIDES) {
      const specs = ulnarHeadSubluxation(s, 5);
      const f = limbAxes(atlas, `radius_${s}`)!;
      const tip = at(`tfcc_tunnel_tip_${s}`);
      expect(-dot(sub(fracturedPoint(specs, atlas, `ulna_${s}`, tip), tip), f.ant)).toBeCloseTo(5, 0);
      const pos = geometry(`ulna_${s}`).positions;
      for (let i = 0; i < pos.length; i += 3) {
        const p: Vec3 = [pos[i], pos[i + 1], pos[i + 2]];
        if (dot(sub(p, f.origin), f.up) > 60) continue;
        const q = fracturedPoint(specs, atlas, `ulna_${s}`, p);
        if (insideMesh(geometry(`radius_${s}`), q)) expect(distanceToSurface(geometry(`radius_${s}`), q)).toBeLessThan(0.8);
      }
    }
  });
});
