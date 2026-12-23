import { describe, expect, it } from "vitest";
import { distalFemoralValgus, fracturedPoint } from "../src/fracture";
import { hipKneeAnkle, weightBearingRatio } from "../src/measures";
import { atlas } from "./helpers";

describe("distal femoral osteotomy", () => {
  it("valgus moves the weight-bearing line laterally and opening brings it back to the centre", () => {
    for (const s of ["L", "R"] as const) {
      const at = (m: Parameters<typeof distalFemoralValgus>[1]) => {
        const specs = distalFemoralValgus(s, m);
        const get = (id: string) => fracturedPoint(specs, atlas, atlas.landmark(id).bone, atlas.landmark(id).position);
        return { hka: hipKneeAnkle(get, s), wbl: weightBearingRatio(get, s) };
      };
      const [normal, valgus, fixed] = [at({}), at({ valgus: 8 }), at({ valgus: 8, opening: 11 })];
      // 膝より上で曲がるので大腿骨の機能軸も動き、HKA の変化は曲げた角度よりすこし小さい
      expect(valgus.hka - normal.hka).toBeGreaterThan(6);
      expect(valgus.hka - normal.hka).toBeLessThan(8);
      expect(valgus.wbl).toBeGreaterThan(normal.wbl + 20);
      expect(Math.abs(fixed.wbl - 50)).toBeLessThan(4);
    }
  });
});
