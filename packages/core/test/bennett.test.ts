import { describe, expect, it } from "vitest";
import { bennettFracture, fractureAxes, fracturedPoint, fragmentAt } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("Bennett fracture", () => {
  for (const s of ["L", "R"] as const) {
    const lm = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const mc = `metacarpal1_${s}`;

    it(`${s}: 骨幹はずれ、整復すると元に戻る`, () => {
      const out = bennettFracture(s, { lateral: 3.5, dorsal: 2.5, proximal: 4, adduction: 14 });
      expect(distance(fracturedPoint(out, atlas, mc, lm("cmc_tunnel_exit")), lm("cmc_tunnel_exit"))).toBeGreaterThan(3);
      expect(distance(fracturedPoint(bennettFracture(s), atlas, mc, lm("thumb_mp")), lm("thumb_mp"))).toBeLessThan(1e-6);
    });

    it(`${s}: 橈背側は骨幹側に含まれ、鋼線は大菱形骨と第2中手骨へ届く`, () => {
      const [spec] = bennettFracture(s);
      const f = fractureAxes(atlas, spec)!;
      for (const id of ["cmc_tunnel_exit", "cmc_wrap", "thumb_mp"]) expect(fragmentAt(spec, f, lm(id))).toBe(1);
      expect(distance(lm("bennett_wire1_tip"), lm("trapezium_center"))).toBeLessThan(3);
      expect(distance(lm("bennett_wire2"), lm("bennett_wire2_tip"))).toBeGreaterThan(20);
      expect(distance(lm("bennett_wire2"), lm("bennett_wire2_tip"))).toBeLessThan(65);
    });
  }
});
