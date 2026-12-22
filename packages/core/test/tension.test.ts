import { describe, expect, it } from "vitest";
import { bipartitePatella, limbAxes, fractureAxes, fragmentAt, fracturedPoint, olecranonFracture, patellaFracture } from "../src/fracture";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, geometry } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("tension band wiring of the patella and the olecranon", () => {
  it("both pins cross the fracture, and the proximal ends move with the pulled fragment", () => {
    for (const s of SIDES) {
      for (const [name, spec, bone] of [
        ["patella", patellaFracture(s, { gap: 12 }), `patella_${s}`],
        ["olecranon", olecranonFracture(s, { gap: 10 }), `ulna_${s}`],
      ] as const) {
        const f = fractureAxes(atlas, spec)!;
        for (const i of [1, 2]) {
          const [entry, tip] = [at(`${name}_pin${i}_${s}`), at(`${name}_pin${i}_tip_${s}`)];
          expect([entry, tip].map((p) => fragmentAt(spec, f, p)), `${name} ${s}`).toEqual([0, 1]);
          expect(fracturedPoint([spec], atlas, bone, entry)[1] - entry[1]).toBeGreaterThan(9);
          expect(distance(fracturedPoint([spec], atlas, bone, tip), tip)).toBeCloseTo(0, 6);
          expect(atlas.landmark(`${name}_pin${i}_${s}`).meta!.clearance).toBeGreaterThan(0.8 + 1.5);
        }
      }
    }
  });

  it("the wire crosses the fracture twice, in front of the patella and behind the olecranon", () => {
    for (const s of SIDES) {
      for (const [name, spec, front] of [["patella", patellaFracture(s), 1], ["olecranon", olecranonFracture(s), -1]] as const) {
        const f = fractureAxes(atlas, spec)!;
        const loop = Array.from({ length: 20 }, (_, i) => at(`${name}_band${i + 1}_${s}`));
        const part = loop.map((p) => fragmentAt(spec, f, p));
        expect(part.filter((x, i) => x !== part[(i + 1) % 20])).toHaveLength(2);
        // 8 の字: 2 本の斜めの線は左右が入れ替わる
        const k = Math.sign(loop[19][0] - loop[0][0]);
        expect(Math.sign(loop[9][0] - loop[10][0])).toBe(k);
        const center = at(name === "patella" ? `patella_center_${s}` : `trochlear_notch_${s}`);
        for (const p of [loop[4], loop[14]]) expect((p[2] - center[2]) * front).toBeGreaterThan(5);
      }
    }
  });
});

describe("bipartite patella", () => {
  it("the unfused corner is superolateral, about a tenth of the frontal area, and joined by a thin layer of cartilage", () => {
    for (const s of ["L", "R"] as const) {
      const spec = bipartitePatella(s);
      const f = limbAxes(atlas, spec.bone)!;
      const g = geometry(spec.bone);
      const area = [0, 0, 0];
      for (let i = 0; i < g.index.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => toLocal(f, [0, 1, 2].map((x) => g.positions[g.index[i + k] * 3 + x]) as Vec3));
        const mid = [0, 1, 2].map((x) => (a[x] + b[x] + c[x]) / 3) as Vec3;
        area[fragmentAt(spec, f, fromLocal(f, mid))] += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
      }
      const share = area[0] / (area[0] + area[1] + area[2]);
      expect(share).toBeGreaterThan(0.06);
      expect(share).toBeLessThan(0.12);
      expect(fragmentAt(spec, f, fromLocal(f, [16, 12, 0]))).toBe(0);
      for (const p of [[-16, 12, 0], [16, -8, 0], [0, 0, 0]] as Vec3[]) expect(fragmentAt(spec, f, fromLocal(f, p))).toBe(2);
      expect(bipartitePatella(s, { excised: true }).fragments.map((x) => !!x.removed)).toEqual([true, true, false]);
    }
  });
});
