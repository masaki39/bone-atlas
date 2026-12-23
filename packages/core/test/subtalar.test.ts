import { describe, expect, it } from "vitest";
import { distance, sub } from "../src/vec";
import { atlas } from "./helpers";

describe("subtalar arthrodesis", () => {
  for (const s of ["L", "R"] as const) {
    const at = (id: string) => atlas.landmark(`${id}_${s}`).position;

    it(`${s}: 傷んだ関節面は、距骨と踵骨で向かい合っている`, () => {
      expect(distance(at("subtalar_wear_talus"), at("subtalar_wear_calcaneus"))).toBeLessThan(4);
    });

    it(`${s}: 2 本のスクリューは踵の後ろから入り、後関節面を越えて距骨で終わる`, () => {
      const joint = at("subtalar_wear_calcaneus");
      for (const k of [1, 2]) {
        const [entry, tip] = [at(`subtalar_screw${k}_entry`), at(`subtalar_screw${k}_tip`)];
        expect(entry[2]).toBeLessThan(joint[2] - 20);
        expect(entry[1]).toBeLessThan(joint[1] - 15);
        const v = sub(tip, entry);
        expect(v[1]).toBeGreaterThan(20);
        expect(v[2]).toBeGreaterThan(20);
        // 半径 3.25 mm の軸が骨に収まる
        expect((atlas.landmark(`subtalar_screw${k}_tip_${s}`).meta as { clearance: number }).clearance).toBeGreaterThan(3.25);
      }
    });

    it(`${s}: 2 本のスクリューはぶつからず、1 本目が前へ届く`, () => {
      const line = (k: number) => Array.from({ length: 41 }, (_, i) => [0, 1, 2].map((a) => at(`subtalar_screw${k}_entry`)[a] + ((at(`subtalar_screw${k}_tip`)[a] - at(`subtalar_screw${k}_entry`)[a]) * i) / 40) as [number, number, number]);
      expect(Math.min(...line(1).flatMap((p) => line(2).map((q) => distance(p, q))))).toBeGreaterThan(7);
      expect(at("subtalar_screw1_tip")[2]).toBeGreaterThan(at("subtalar_screw2_tip")[2]);
    });
  }
});
