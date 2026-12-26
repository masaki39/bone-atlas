import { describe, expect, it } from "vitest";
import { matte } from "../src/three/matte";
import { videoExtension, videoSize, wrapText } from "../../../apps/demo/lib/capture";

describe("video download", () => {
  it("keeps the shape, stays within Full HD worth of pixels and uses even sides for H.264", () => {
    for (const [w, h] of [[1560, 1162], [3840, 2160], [781, 521], [780, 1600]]) {
      const [a, b] = videoSize(w, h);
      expect([a % 2, b % 2]).toEqual([0, 0]);
      expect(a * b).toBeLessThanOrEqual(1920 * 1080);
      expect(a).toBeLessThanOrEqual(w);
      expect(Math.abs(a / b / (w / h) - 1)).toBeLessThan(0.01);
    }
    expect(videoSize(3840, 2160)).toEqual([1920, 1080]);
  });

  it("names the file after what the browser recorded", () => {
    expect(videoExtension("video/mp4;codecs=avc1.640028")).toBe("mp4");
    expect(videoExtension("video/webm;codecs=vp9")).toBe("webm");
  });
});

describe("matte", () => {
  it("recovers opaque, half-transparent and empty pixels from pictures on black and on white", () => {
    const pixels = [[200, 100, 50, 255], [200, 100, 50, 128], [0, 0, 0, 0]];
    const on = (bg: number) => Uint8ClampedArray.from(pixels.flatMap(([r, g, b, a]) => [...[r, g, b].map((v) => (v * a + bg * (255 - a)) / 255), 255]));
    const out = matte(on(0), on(255));
    pixels.flat().forEach((v, i) => expect(Math.abs(out[i] - v)).toBeLessThanOrEqual(2));
  });
});

describe("並べた画像の段階の名前", () => {
  const measure = (s: string) => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 2 : 1), 0);
  it("英語は語の切れ目で分け、どの行も幅に入る", () => {
    const text = "2. Cut across from the notch just above the acetabulum to the anterior spine";
    const lines = wrapText(text, 24, measure);
    expect(lines.join(" ")).toBe(text);
    for (const l of lines) expect(measure(l)).toBeLessThanOrEqual(24);
  });
  it("日本語は字の切れ目で分け、行の頭に句読点、行の終わりに開き括弧を置かない", () => {
    const text = "1. 骨片を元に戻して、関節面をそろえる (直視下)";
    const lines = wrapText(text, 16, measure);
    expect(lines.length).toBeGreaterThan(2);
    expect(lines.join("").replace(/ /g, "")).toBe(text.replace(/ /g, ""));
    for (const l of lines) expect(l).not.toMatch(/^[、。)]|[(「]$/);
  });
});
