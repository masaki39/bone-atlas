import { describe, expect, it } from "vitest";
import { contourRod, ROD_REACH } from "../src/rod";
import type { Vec3 } from "../src/types";
import { angleBetween, distance, sub } from "../src/vec";

/** いちばん大きい折れの角度 (度) */
const worst = (p: Vec3[]) => Math.max(...p.slice(2).map((_, i) => angleBetween(sub(p[i + 1], p[i]), sub(p[i + 2], p[i + 1]))));
/** 後弯の弧に並ぶ頭。dz だけ 1 つおきに前後へずらす */
const heads = (dz: number): Vec3[] => Array.from({ length: 9 }, (_, i) => {
  const t = (i - 4) * 0.09;
  return [30, -300 * Math.sin(t), -300 * Math.cos(t) + (i % 2 ? dz : -dz)];
});

describe("contourRod", () => {
  it("keeps a smooth arc as it is", () => {
    contourRod(heads(0)).forEach((p, i) => expect(distance(p, heads(0)[i])).toBeLessThan(0.1));
  });

  it("evens out heads that are out of line, within reach", () => {
    const rough = heads(2);
    const rod = contourRod(rough);
    expect(worst(rod)).toBeLessThan(worst(rough) / 2);
    rod.forEach((p, i) => expect(distance(p, rough[i])).toBeLessThanOrEqual(ROD_REACH + 1e-9));
  });

  it("leaves short constructs through their heads, and never moves a head beyond reach", () => {
    expect(contourRod(heads(3).slice(0, 3))).toEqual(heads(3).slice(0, 3));
    const far = heads(0);
    far[4] = [30, far[4][1], far[4][2] - 30];
    contourRod(far).forEach((p, i) => expect(distance(p, far[i])).toBeLessThanOrEqual(ROD_REACH + 1e-9));
  });
});
