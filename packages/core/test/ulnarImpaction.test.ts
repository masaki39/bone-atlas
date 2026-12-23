import { describe, expect, it } from "vitest";
import { fracturedPoint, fractureAxes, fragmentAt, longUlna } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("ulnar impaction and shortening", () => {
  for (const s of ["L", "R"] as const) {
    const lm = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const at = (m: Parameters<typeof longUlna>[1], id: string) => fracturedPoint([longUlna(s, m)], atlas, `ulna_${s}`, lm(id));

    it(`${s}: 尺骨頭が月状骨に近づき、短縮すると離れる`, () => {
      const gap = (m: Parameters<typeof longUlna>[1]) => distance(at(m, "ulnar_head"), lm("lunate_axis_prox"));
      expect(gap({})).toBeLessThan(distance(lm("ulnar_head"), lm("lunate_axis_prox")) - 1);
      expect(gap({ cut: 3, closed: true })).toBeGreaterThan(gap({}) + 1.5);
    });

    it(`${s}: 骨切りはプレートの中央の、スクリューのない所を通る`, () => {
      const spec = longUlna(s, { cut: 3 });
      const f = fractureAxes(atlas, spec)!;
      const parts = [1, 2, 3, 4, 5, 6, 7].map((i) => fragmentAt(spec, f, lm(`ulnar_shortening_plate${i}`)));
      expect(parts).toEqual([0, 0, 0, 1, 2, 2, 2]);
      for (const i of [1, 2, 3, 5, 6, 7]) expect(fragmentAt(spec, f, lm(`ulnar_shortening_plate${i}_tip`))).toBe(i < 4 ? 0 : 2);
      expect(distance(at({}, "ulna_plate1"), lm("ulna_plate1"))).toBeCloseTo(distance(at({}, "ulnar_head"), lm("ulnar_head")), 6);
    });
  }
});
