import { describe, expect, it } from "vitest";
import { STERNUM_SHIFT, sternumCut, sternumPlates } from "../src/sternum";
import { dot } from "../src/vec";

describe("sternum", () => {
  it("上の骨片を残し、下の骨片を後ろへずらす", () => {
    const cut = sternumCut();
    if (typeof cut === "string") throw new Error("切る面がない");
    expect(dot(cut.plane.n, [0, 480, 90])).toBeGreaterThan(cut.plane.k);
    expect(dot(cut.plane.n, [0, 400, 120])).toBeLessThan(cut.plane.k);
    expect(STERNUM_SHIFT[2]).toBeLessThan(-8);
  });
  it("2 枚のプレートが骨折をまたぐ", () => {
    const cut = sternumCut();
    if (typeof cut === "string") throw new Error("切る面がない");
    const plates = sternumPlates();
    expect(plates).toHaveLength(2);
    for (const { path, screws } of plates) {
      const above = screws.filter((i) => dot(cut.plane.n, path[i].p) > cut.plane.k).length;
      expect(above).toBe(3);
      expect(screws.length).toBe(6);
    }
  });
});
