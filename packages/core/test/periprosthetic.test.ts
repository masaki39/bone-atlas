import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fragmentAt, fracturedPoint, limbAxes, periprostheticHipFracture } from "../src/fracture";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

const at = (id: string): Vec3 => atlas.landmark(id).position;

describe("periprosthetic fracture around a hip stem", () => {
  for (const s of ["L", "R"] as const) {
    const bone = `femur_${s}`;
    const f = limbAxes(atlas, bone)!;
    const spec = periprostheticHipFracture(s);
    const piece = (p: Vec3) => fragmentAt(spec, f, p);

    it(`separates the trochanters and the shaft around the stem (${s})`, () => {
      expect(spec.fragments[piece(at(`femoral_head_center_${s}`))].removed).toBe(true);
      expect(piece(at(`lesser_trochanter_${s}`))).toBe(1);
      expect(piece(at(`greater_trochanter_${s}`))).toBe(2);
      expect(piece(at(`femoral_nail_end_${s}`))).toBe(3);
    });

    it(`the distal shaft migrates upward and is back in place after reduction (${s})`, () => {
      const p = at(`femoral_nail_end_${s}`);
      const rise = toLocal(f, fracturedPoint([spec], atlas, bone, p))[1] - toLocal(f, p)[1];
      expect(rise).toBeGreaterThan(15);
      expect(distance(fracturedPoint([periprostheticHipFracture(s, { open: 0 })], atlas, bone, p), p)).toBeLessThan(1e-6);
      expect(distance(fracturedPoint([periprostheticHipFracture(s, { distal: 0 })], atlas, bone, p), p)).toBeLessThan(1e-6);
    });

    it(`the wires are on the proximal fragments and the long stem passes the fracture by two bone diameters (${s})`, () => {
      const ring = Array.from({ length: 12 }, (_, i) => at(`femoral_cerclage2_${i + 1}_${s}`));
      expect(ring.some((p) => piece(p) === 1)).toBe(true);
      expect(ring.some((p) => piece(p) !== 1)).toBe(true);
      const width = distance(ring[0], ring[6]);
      // 骨折のいちばん低い所: 軸に沿って下り、輪の外周がすべて遠位の骨片になる高さ
      const [prox, end, dist] = ["shaft_prox", "nail_end", "shaft_dist"].map((x) => at(`femoral_${x}_${s}`));
      const low = Math.min(...Array.from({ length: 200 }, (_, i) => -i).flatMap((u) => ring.map((p) => toLocal(f, p)).filter(([l, , a]) => fragmentAt(spec, f, [0, 1, 2].map((k) => f.origin[k] + f.left[k] * l + f.up[k] * u + f.ant[k] * a) as Vec3) !== 3).map(() => u)));
      const tip = toLocal(f, end.map((v, k) => v + (dist[k] - v) * 0.5) as Vec3)[1];
      expect(toLocal(f, prox)[1]).toBeLessThan(0);
      expect(low - tip).toBeGreaterThan(2 * width);
    });
  }
});
