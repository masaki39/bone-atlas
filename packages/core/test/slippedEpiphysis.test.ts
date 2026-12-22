import { describe, expect, it } from "vitest";
import { slippedEpiphysis } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const rest = (id: string) => atlas.landmark(id).position;

describe("slipped capital femoral epiphysis", () => {
  for (const side of ["L", "R"] as const) {
    const at = (m: Parameters<typeof slippedEpiphysis>[1]) => posedLookup(atlas, {}, [], [slippedEpiphysis(side, m)]);
    const ids = ["femoral_head_center", "femoral_head_apex", "femoral_neck_center", "greater_trochanter", "klein1"].map((x) => `${x}_${side}`);

    it(`${side}: nothing moves without a slip`, () => {
      const g = at({});
      for (const id of ids) expect(distance(g(id), rest(id)), id).toBeCloseTo(0, 6);
    });

    it(`${side}: the head stays in the socket while the neck moves forwards and upwards`, () => {
      const g = at({ posterior: 45, inferior: 14, external: 20 });
      expect(distance(g(ids[0]), rest(ids[0]))).toBeLessThan(0.1);
      const [from, to] = [rest(ids[2]), g(ids[2])];
      expect(to[2] - from[2]).toBeGreaterThan(5);
      expect(to[1] - from[1]).toBeGreaterThan(2);
    });

    it(`${side}: the Klein line crosses the head only without a slip`, () => {
      // 正面から見て、骨頭の中心から線までの距離を骨頭の半径と比べる
      const miss = (g: (id: string) => readonly number[]) => {
        const [c, a, b] = [g(ids[0]), g(`klein1_${side}`), g(`klein2_${side}`)];
        const [x, y] = [b[0] - a[0], b[1] - a[1]];
        return Math.abs((c[0] - a[0]) * y - (c[1] - a[1]) * x) / Math.hypot(x, y);
      };
      const radius = distance(rest(ids[0]), rest(ids[1]));
      expect(miss(rest)).toBeLessThan(radius - 2);
      expect(miss(at({ posterior: 45, inferior: 14, external: 20 }))).toBeGreaterThan(radius - 1);
    });
  }
});
