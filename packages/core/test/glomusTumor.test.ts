import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { bedSuture, FINGERTIP_LANDMARKS, glomusSkin, glomusTumor, nailPlate } from "../src/glomusTumor";
import { fingerAt } from "../src/syndactyly";
import { distance } from "../src/vec";
import { atlas, geometry, isInside } from "./helpers";

const f = limbAxes(atlas, "metacarpal4_L")!;

describe("爪の下のグロムス腫瘍", () => {
  it("腫瘍は末節骨の背側、皮膚の内側にある", () => {
    const { center, radius } = glomusTumor();
    expect(isInside(geometry("finger4_L"), fromLocal(f, center))).toBe(false);
    const { c, r, dorsal } = fingerAt(1, 0.872);
    const depth = center.reduce((s, x, k) => s + (x - c[k]) * dorsal[k], 0);
    expect(depth).toBeGreaterThan(2);
    expect(depth + radius).toBeLessThan(0.94 * r);
  });

  it("爪床の傷は、切り開いた段階だけにある", () => {
    for (const s of ["normal", "tumor", "exposed", "opened", "excised", "repaired"] as const) {
      const m = glomusSkin(s);
      expect(m.positions.flat().every(Number.isFinite)).toBe(true);
      expect(m.kinds.includes("bed")).toBe(true);
      expect(m.kinds.includes("raw"), s).toBe(s === "opened" || s === "excised");
    }
    expect(bedSuture()).toHaveLength(6);
  });

  it("外した爪は、もとの形のまま指から離れる", () => {
    const [on, off] = [nailPlate(false), nailPlate(true)];
    expect(distance(on[0][0], on[24][24])).toBeCloseTo(distance(off[0][0], off[24][24]));
    expect(distance(on[12][12], off[12][12])).toBeGreaterThan(18);
  });

  it("指先のランドマークは、皮膚の先にある", () => {
    for (const { id, position } of FINGERTIP_LANDMARKS) {
      const axes = limbAxes(atlas, `metacarpal4_${id.slice(-1)}`)!;
      expect(distance(position, fromLocal(axes, fingerAt(1, 0.99).c)), id).toBeLessThan(0.3);
    }
  });
});
