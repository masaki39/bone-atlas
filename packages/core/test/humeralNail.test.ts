import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { HUMERAL_NAIL, HUMERAL_NAIL_LOCKS, HUMERAL_NAIL_RADIUS } from "../src/humeralNail";
import { atlas, geometry, signedDepth } from "./helpers";

describe("上腕骨の髄内釘", () => {
  for (const side of ["L", "R"] as const) {
    const f = limbAxes(atlas, `humerus_${side}`)!;
    const depth = (p: [number, number, number]) => signedDepth(geometry(`humerus_${side}`), fromLocal(f, p));
    it(`${side}: 釘は骨の中を通り、骨幹の壁を破らない`, () => {
      // 入口は骨頭の面のすぐ下
      expect(depth(HUMERAL_NAIL[0])).toBeGreaterThan(0);
      HUMERAL_NAIL.slice(1).forEach((p, i) => {
        const next = HUMERAL_NAIL[Math.min(HUMERAL_NAIL.length - 1, i + 2)];
        for (const k of [0, 0.5]) expect(depth(p.map((x, j) => x + (next[j] - x) * k) as [number, number, number]), `${p}`).toBeGreaterThan(HUMERAL_NAIL_RADIUS.shaft + 1);
      });
    });
    it(`${side}: 上のいちばん長いスクリューの先は、骨頭の関節面の手前で止まる`, () => {
      expect(depth(HUMERAL_NAIL_LOCKS.proximal[0][1])).toBeGreaterThan(3);
    });
    it(`${side}: 横止めスクリューは釘を貫き、頭は骨の外にある`, () => {
      for (const list of Object.values(HUMERAL_NAIL_LOCKS)) for (const [a, b] of list) {
        expect(depth(a)).toBeLessThan(1);
        const mid = Array.from({ length: 41 }, (_, i) => a.map((x, j) => x + ((b[j] - x) * i) / 40));
        const nail = HUMERAL_NAIL.flatMap((p, i) => (HUMERAL_NAIL[i + 1] ? Array.from({ length: 20 }, (_, k) => p.map((x, j) => x + ((HUMERAL_NAIL[i + 1][j] - x) * k) / 20)) : [p]));
        expect(Math.min(...mid.flatMap((m) => nail.map((n) => Math.hypot(m[0] - n[0], m[1] - n[1], m[2] - n[2]))))).toBeLessThan(1.5);
      }
    });
  }
});
