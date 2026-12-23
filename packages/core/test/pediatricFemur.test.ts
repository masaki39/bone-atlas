import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, pediatricFemoralShaftFracture } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("elastic nailing of the child's femoral shaft", () => {
  for (const s of ["L", "R"] as const) {
    const k = s === "L" ? 1 : -1;
    const nail = (from: string) => Array.from({ length: 15 }, (_, i) => atlas.landmark(`femoral_esin_${from}${i + 1}_${s}`).position);
    const [lateral, medial] = [nail("lateral"), nail("medial")];
    const spec = pediatricFemoralShaftFracture(s);
    const part = (p: [number, number, number]) => fragmentAt(spec, fractureAxes(atlas, spec)!, p);

    it(`${s}: 2 本とも遠位の骨片から入り、近位の骨片で終わる`, () => {
      for (const n of [lateral, medial]) {
        expect(part(n[1])).toBe(1);
        expect(part(n[14])).toBe(0);
      }
    });

    it(`${s}: 骨折の高さでは左右が入れ替わり、反対側の壁に寄る`, () => {
      const at = lateral.findIndex((p) => Math.abs(p[1] - (atlas.landmark(`femoral_head_center_${s}`).position[1] - 225)) < 1);
      expect(at).toBeGreaterThan(1);
      expect((lateral[1][0] - medial[1][0]) * k).toBeGreaterThan(20);
      expect((lateral[at][0] - medial[at][0]) * k).toBeLessThan(-5);
      expect((lateral[14][0] - medial[14][0]) * k).toBeGreaterThan(5);
    });

    it(`${s}: 2 本はどこでも重ならない (太さ 3.6 mm)`, () => {
      const dense = (n: [number, number, number][]) => n.slice(0, -1).flatMap((p, i) => Array.from({ length: 10 }, (_, j) => p.map((x, a) => x + ((n[i + 1][a] - x) * j) / 10) as [number, number, number]));
      const [a, b] = [dense(lateral), dense(medial)];
      expect(Math.min(...a.map((p) => Math.min(...b.map((q) => distance(p, q)))))).toBeGreaterThan(3.6);
    });

    it(`${s}: 入れる所は膝の成長軟骨より上`, () => {
      const knee = atlas.landmark(`knee_center_${s}`).position[1];
      for (const n of [lateral, medial]) expect(Math.min(...n.map((p) => p[1])) - knee).toBeGreaterThan(55);
    });
  }
});
