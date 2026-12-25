import { describe, expect, it } from "vitest";
import { AXILLARY_NERVE, FIBROUS_BANDS, PINCH_AT } from "../src/quadrilateralSpace";
import type { Vec3 } from "../src/types";
import { geometry, signedDepth } from "./helpers";

const bones = ["humerus_L", "scapula_L"].map(geometry);
const part = (name: string) => AXILLARY_NERVE.find((x) => x.name === name)!;
const dist = (a: Vec3, b: Vec3) => Math.hypot(...a.map((x, i) => x - b[i]));
/** 折れ線の、道のりの割合 t の点 */
function at(path: Vec3[], t: number): Vec3 {
  const len = path.slice(1).map((p, i) => dist(p, path[i]));
  let d = t * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (d <= len[i]) return path[i].map((x, k) => x + ((path[i + 1][k] - x) * d) / len[i]) as Vec3;
    d -= len[i];
  }
  return path.at(-1)!;
}

describe("四辺形間隙の腋窩神経", () => {
  it("神経は骨に入らない", () => {
    for (const { name, path } of AXILLARY_NERVE) for (let t = 0; t <= 1.0001; t += 0.05) {
      const p = at(path, Math.min(1, t));
      for (const g of bones) expect(signedDepth(g, p), `${name} ${p}`).toBeLessThan(-0.5);
    }
  });
  it("枝は本幹と後枝から続く", () => {
    const end = part("trunk").path.at(-1)!;
    expect(part("anterior").path[0]).toEqual(end);
    expect(part("posterior").path[0]).toEqual(end);
    const from = part("teresMinor").path[0];
    expect(Math.min(...Array.from({ length: 101 }, (_, i) => dist(at(part("posterior").path, i / 100), from)))).toBeLessThan(2);
  });
  it("くびれは、線維の束のどちらかのすぐそばにある", () => {
    const p = at(part("posterior").path, PINCH_AT);
    const near = Math.min(...FIBROUS_BANDS.flatMap((b) => Array.from({ length: 101 }, (_, i) => dist(at(b, i / 100), p))));
    expect(near).toBeLessThan(5);
  });
});
