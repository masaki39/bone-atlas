import { describe, expect, it } from "vitest";
import { type Local } from "../src/anatomy";
import { superficialisPath } from "../src/camptodactyly";
import { giantFingerSkin, GROWTH } from "../src/macrodactyly";

const length = (q: Local[]) => q.slice(1).reduce((s, p, i) => s + Math.hypot(...p.map((x, k) => x - q[i][k])), 0);
const reach = (stage: "normal" | "static" | "progressive") => {
  // 中指の筒 (前半の点) の、いちばん先の高さ
  const p = giantFingerSkin(stage).positions.slice(0, 260 * 120);
  return Math.min(...p.map((x) => x[1]));
};

describe("指の変形", () => {
  it("屈指症では、浅指屈筋の腱の通り道が短くなる", () => {
    expect(length(superficialisPath("bent"))).toBeLessThan(length(superficialisPath("normal")) - 2);
  });
  it("巨指症の中指は、静止型でほぼ 1.5 倍、進行型でさらに大きい", () => {
    expect((GROWTH.static.length + GROWTH.static.width) / 2).toBeCloseTo(1.5, 1);
    expect(GROWTH.progressive.length).toBeGreaterThan(GROWTH.static.length);
    expect(reach("static")).toBeLessThan(reach("normal") - 20);
    expect(reach("progressive")).toBeLessThan(reach("static") - 5);
  });
});
