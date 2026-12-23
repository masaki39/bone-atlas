import { describe, expect, it } from "vitest";
import { videoExtension, videoSize } from "../../../apps/demo/lib/capture";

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
