import { describe, expect, it } from "vitest";
import { toLocal, type Local } from "../src/anatomy";
import { FOOT_BONES, fracturedPoint, limbAxes, verticalTalus } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

for (const side of ["L", "R"] as const) {
  describe(`先天性垂直距骨 ${side}`, () => {
    const f = limbAxes(atlas, `heel_${side}`)!;
    const center = (bone: string, m: Parameters<typeof verticalTalus>[1]): Local => {
      const g = geometry(`${bone}_${side}`);
      const n = g.positions.length / 3;
      const c: Vec3 = [0, 0, 0];
      for (let i = 0; i < g.positions.length; i++) c[i % 3] += g.positions[i] / n;
      return toLocal(f, fracturedPoint(verticalTalus(side, m), atlas, `${bone}_${side}`, c));
    };
    /** 距骨の頭 (かかとの座標) が動いた先 */
    const head = (m: Parameters<typeof verticalTalus>[1]): Local => {
      const p: Vec3 = [0, 1, 2].map((i) => f.origin[i] + f.left[i] * -17 + f.up[i] * 4.5 + f.ant[i] * 36) as Vec3;
      return toLocal(f, fracturedPoint(verticalTalus(side, m), atlas, `talus_${side}`, p));
    };
    it("0 なら、もとの位置のまま", () => {
      for (const b of FOOT_BONES) center(b, {}).forEach((x, i) => expect(x).toBeCloseTo(center(b, { severity: 0, equinus: 0 })[i], 6));
      expect(head({})[1]).toBeCloseTo(4.5, 4);
    });
    it("距骨の頭が下がり、舟状骨は頭より背側へ外れ、前足部は上と外へ向く", () => {
      const sick = { severity: 1 };
      expect(head(sick)[1]).toBeLessThan(head({})[1] - 10);
      expect(center("navicular", sick)[1] - head(sick)[1]).toBeGreaterThan(15);
      expect(center("metatarsal1", sick)[1]).toBeGreaterThan(center("metatarsal1", {})[1] + 10);
      expect(center("metatarsal1", sick)[0]).toBeGreaterThan(center("metatarsal1", {})[0] + 10);
    });
    it("整復されたあとの尖足では、距舟関節の位置関係が変わらない", () => {
      const gap = (m: Parameters<typeof verticalTalus>[1]) => Math.hypot(...center("navicular", m).map((x, i) => x - center("talus", m)[i]));
      expect(gap({ equinus: 15 })).toBeCloseTo(gap({}), 4);
    });
  });
}
