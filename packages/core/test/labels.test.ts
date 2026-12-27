import { describe, expect, it } from "vitest";
import { layoutLabels, type LabelBox } from "../src/three/labels";

const box = (o: Partial<LabelBox>): LabelBox => ({ x: 100, y: 100, w: 60, h: 20, cx: 0.5, cy: 0.5, avoid: true, ...o });

describe("layoutLabels", () => {
  it("あとから文字を書く範囲を空ける", () => {
    const [a] = layoutLabels([box({ x: 40, y: 12, avoid: true })], 400, 300, [{ left: 0, top: 0, w: 200, h: 30 }]);
    expect(a.top).toBeGreaterThanOrEqual(30);
  });

  it("leaves a label that fits where it is", () => {
    expect(layoutLabels([box({})], 400, 300)).toEqual([{ left: 70, top: 90 }]);
  });

  it("keeps labels near the edge inside the stage", () => {
    const [l, r, t, b] = layoutLabels([box({ x: 5 }), box({ x: 395 }), box({ x: 200, y: 2 }), box({ x: 200, y: 299 })], 400, 300);
    expect(l.left).toBeGreaterThanOrEqual(0);
    expect(r.left + 60).toBeLessThanOrEqual(400);
    expect(t.top).toBeGreaterThanOrEqual(0);
    expect(b.top + 20).toBeLessThanOrEqual(300);
  });

  it("lets a label slide out with its point, unless pinned", () => {
    const at = (x: number, pin = false) => layoutLabels([box({ x, pin })], 400, 300)[0].left;
    expect(at(0) - at(-1)).toBeCloseTo(1);
    expect(at(-200) + 60).toBeLessThan(0);
    expect(at(-200, true)).toBeGreaterThanOrEqual(0);
  });

  it("keeps a lingering label whole while its point is less than a label outside", () => {
    const at = (x: number) => layoutLabels([box({ x, linger: true })], 400, 300)[0].left;
    expect(at(-59)).toBeGreaterThanOrEqual(0);
    expect(at(459) + 60).toBeLessThanOrEqual(400);
    expect(at(-60) - at(-61)).toBeCloseTo(1);
    expect(at(600)).toBeGreaterThan(400);
  });

  it("moves overlapping labels apart vertically and leaves fixed ones alone", () => {
    const out = layoutLabels([box({}), box({ x: 110, y: 105 }), box({ x: 105, y: 98 })], 400, 300);
    const tops = out.map((p) => p.top).sort((a, b) => a - b);
    expect(tops[1] - tops[0]).toBeGreaterThanOrEqual(20);
    expect(tops[2] - tops[1]).toBeGreaterThanOrEqual(20);
    expect(layoutLabels([box({}), box({ avoid: false })], 400, 300)[1]).toEqual({ left: 70, top: 90 });
  });
});
