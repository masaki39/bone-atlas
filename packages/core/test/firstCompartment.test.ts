import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("first extensor compartment", () => {
  for (const s of ["L", "R"] as const) {
    const at = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const lateral = (p: Vec3) => p[0] * (s === "L" ? 1 : -1);
    const nearest = (p: Vec3, key: string, n: number) => {
      // 折れ線の上でいちばん近い点までの距離
      let best = Infinity;
      for (let i = 1; i < n; i++) for (let t = 0; t <= 1; t += 0.05) {
        const [a, b] = [at(`${key}${i}`), at(`${key}${i + 1}`)];
        best = Math.min(best, distance(p, [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t) as Vec3));
      }
      return best;
    };

    it(`${s}: 長母指外転筋腱は第1中手骨の底、短母指伸筋腱は母指の基節骨の底で終わる`, () => {
      const cmc = at("thumb_axis");
      const mp = at("thumb_mp");
      expect(distance(at("apl8"), cmc)).toBeLessThan(distance(at("apl8"), mp));
      expect(distance(at("epb11"), mp)).toBeLessThan(14);
      expect(at("epb11")[1]).toBeLessThan(mp[1]);
    });

    it(`${s}: 支帯は茎状突起の上にあり、2 本の腱はその内側を、神経は外側を通る`, () => {
      const styloid = at("radial_styloid");
      for (let r = 1; r <= 5; r++) {
        const top = at(`first_compartment${r}_3`);
        expect(top[1]).toBeGreaterThan(styloid[1]);
        expect(nearest(top, "apl", 8)).toBeGreaterThan(1.3);
        expect(nearest(at(`first_compartment${r}_4`), "epb", 11)).toBeGreaterThan(1);
        const nerve = [1, 2, 3, 4, 5, 6, 7].map((i) => at(`superficial_radial_nerve${i}`)).sort((a, b) => Math.abs(a[1] - top[1]) - Math.abs(b[1] - top[1]))[0];
        expect(lateral(nerve)).toBeGreaterThan(lateral(top));
      }
    });
  }
});
