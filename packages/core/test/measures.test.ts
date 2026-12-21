import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Atlas, MEASURES, pelvicIncidence, pelvicTilt, sacralSlope, lumbarLordosis, type Manifest, type PointLookup, type Vec3 } from "../src";

const manifest = JSON.parse(readFileSync(new URL("../../../assets/manifest.json", import.meta.url), "utf8")) as Manifest;
const atlas = new Atlas(manifest, "/atlas");

/** 原点 (股関節軸中心) を通る X 軸まわりに回転 (正 = 前傾)。 */
function rotX(get: PointLookup, deg: number): PointLookup {
  const t = (deg * Math.PI) / 180;
  return (id) => {
    const [x, y, z]: Vec3 = get(id);
    return [x, y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)];
  };
}

describe("spinopelvic parameters", () => {
  it("PI = PT + SS", () => {
    const g = atlas.point;
    expect(pelvicIncidence(g)).toBeCloseTo(pelvicTilt(g) + sacralSlope(g), 6);
  });

  it("PI は骨盤の傾きに依存しない / 前傾で PT は減り SS は増える", () => {
    const g = atlas.point;
    const tilted = rotX(g, 10);
    expect(pelvicIncidence(tilted)).toBeCloseTo(pelvicIncidence(g), 6);
    expect(pelvicTilt(tilted)).toBeCloseTo(pelvicTilt(g) - 10, 6);
    expect(sacralSlope(tilted)).toBeCloseTo(sacralSlope(g) + 10, 6);
  });

  it("atlas の値が生理的な範囲にある", () => {
    const g = atlas.point;
    expect(pelvicIncidence(g)).toBeGreaterThan(30);
    expect(pelvicIncidence(g)).toBeLessThan(75);
    expect(lumbarLordosis(g)).toBeGreaterThan(20);
    expect(lumbarLordosis(g)).toBeLessThan(80);
  });

  it("すべての計測に必要なランドマークがそろっている", () => {
    for (const m of MEASURES) {
      for (const id of m.requires) expect(atlas.landmarks.has(id), `${m.id}: ${id}`).toBe(true);
      expect(Number.isFinite(m.compute(atlas.point))).toBe(true);
    }
  });
});

describe("Atlas", () => {
  it("手動修正でランドマークを上書きできる", () => {
    const a = new Atlas(manifest, "/atlas/", { ASIS_R: { position: [1, 2, 3] } });
    expect(a.landmark("ASIS_R").position).toEqual([1, 2, 3]);
    expect(a.landmark("ASIS_R").method).toBe("manual");
    expect(a.modelUrl("sacrum")).toBe("/atlas/models/sacrum.glb");
  });
});
