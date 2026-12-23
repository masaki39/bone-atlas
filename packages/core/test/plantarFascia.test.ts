import { describe, expect, it } from "vitest";
import { atlas } from "./helpers";

describe("plantar fascia", () => {
  for (const s of ["L", "R"] as const) {
    const at = (ray: number, i: number) => atlas.landmark(`plantar_fascia${ray}_${i}_${s}`).position;
    const lateral = (ray: number, i: number) => at(ray, i)[0] * (s === "L" ? 1 : -1);

    it(`${s}: 踵の内側寄りから始まり、中足骨の骨頭の下を通って指の付け根まで届く`, () => {
      const heel = atlas.landmark(`calcaneal_tuberosity_${s}`).position;
      for (let ray = 1; ray <= 5; ray++) {
        expect(at(ray, 1)[2]).toBeGreaterThan(heel[2]);
        for (let i = 2; i <= 8; i++) expect(at(ray, i)[2]).toBeGreaterThan(at(ray, i - 1)[2]);
      }
      const head = atlas.landmark(`metatarsal1_head_${s}`).position;
      expect(at(1, 8)[2]).toBeGreaterThan(head[2]);
      expect(at(1, 7)[1]).toBeLessThan(head[1]);
    });

    it(`${s}: 5 本の帯は内側から外側へ並び、先へ行くほど広がる`, () => {
      for (let i = 1; i <= 8; i++) for (let ray = 2; ray <= 5; ray++) expect(lateral(ray, i)).toBeGreaterThan(lateral(ray - 1, i));
      expect(lateral(5, 7) - lateral(1, 7)).toBeGreaterThan(2.5 * (lateral(5, 1) - lateral(1, 1)));
    });

    it(`${s}: 踵の近くの厚さは、正常の範囲 (2〜4 mm) にある`, () => {
      const { h } = atlas.landmark(`plantar_fascia3_1_${s}`).meta as { h: number };
      expect(2 * h).toBeGreaterThan(2);
      expect(2 * h).toBeLessThan(4);
    });
  }
});
