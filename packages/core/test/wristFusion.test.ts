import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("total wrist arthrodesis", () => {
  it("the plate runs straight along the back of the wrist and each screw crosses its bone", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `radius_${s}`)!;
      const at = (i: number, tip = "") => atlas.landmark(`wrist_fusion_plate${i}${tip}_${s}`);
      const p = Array.from({ length: 11 }, (_, i) => toLocal(f, at(i + 1).position));
      for (let i = 1; i < p.length; i++) {
        expect(p[i][1]).toBeLessThan(p[i - 1][1]); // 近位から遠位へ
        expect(Math.abs(p[i][2] - p[i - 1][2])).toBeLessThan(2.5); // 段差がない
      }
      for (const [i, bone] of [[1, "radius"], [3, "radius"], [7, "capitate"], [9, "metacarpal3"], [11, "metacarpal3"]] as const) {
        expect(at(i).bone).toBe(`${bone}_${s}`);
        const tip = at(i, "_tip");
        expect(toLocal(f, tip.position)[2]).toBeGreaterThan(p[i - 1][2]); // 背側から掌側へ
        const long = distance(at(i).position, tip.position);
        expect(long).toBeGreaterThan(7);
        expect(long).toBeLessThan(20);
      }
    }
  });
});
