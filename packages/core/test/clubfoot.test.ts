import { describe, expect, it } from "vitest";
import { clubfoot, fracturedPoint } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const CAVE = { cavus: 14, adductus: 50, varus: 28, equinus: 40 };

describe("clubfoot", () => {
  for (const s of ["L", "R"] as const) {
    const k = s === "L" ? 1 : -1;
    const at = (id: string, m: Parameters<typeof clubfoot>[1]) => {
      const { bone, position } = atlas.landmark(`${id}_${s}`);
      return fracturedPoint(clubfoot(s, m), atlas, bone, position);
    };

    it(`${s}: 変形がなければ動かない`, () => {
      for (const id of ["calcaneal_tuberosity", "metatarsal5_head", "achilles11"]) expect(distance(at(id, {}), atlas.landmark(`${id}_${s}`).position)).toBeLessThan(1e-6);
    });

    it(`${s}: それぞれの変形が、名前のとおりの向きに動く`, () => {
      const rest = (id: string) => at(id, {});
      // 尖足: つま先が下がり、かかとが上がる
      expect(at("metatarsal5_head", { equinus: 40 })[1]).toBeLessThan(rest("metatarsal5_head")[1] - 20);
      expect(at("achilles11", { equinus: 40 })[1]).toBeGreaterThan(rest("achilles11")[1] + 15);
      // 内転: 前足部が内側へ
      expect((at("metatarsal5_head", { adductus: 50 })[0] - rest("metatarsal5_head")[0]) * k).toBeLessThan(-30);
      // 内反: かかとの底が内側へ
      expect((at("plantar_fascia1_1", { varus: 28 })[0] - rest("plantar_fascia1_1")[0]) * k).toBeLessThan(-10);
    });

    it(`${s}: 重ねても、足の骨の中の長さは変わらない`, () => {
      const len = (m: Parameters<typeof clubfoot>[1]) => distance(at("metatarsal5_head", m), at("metatarsal5_tuberosity", m));
      expect(len(CAVE)).toBeCloseTo(len({}), 6);
    });
  }
});
