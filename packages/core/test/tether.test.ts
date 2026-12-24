import { describe, expect, it } from "vitest";
import { fromLocal, vertebraFrame, vertebraRange } from "../src/anatomy";
import { atlas, geometry, insideMesh } from "./helpers";

describe("椎体テザリングのスクリュー", () => {
  it("椎体の中央を横に貫く線が、T5–T12 で骨の中にあり、脊柱管に入らない", () => {
    for (const bone of vertebraRange("T5", "T12")) {
      const f = vertebraFrame(atlas, bone)!;
      const [u, a] = [(f.uSup + f.uInf) / 2, (f.aAnt + f.aPost) / 2 + 1];
      expect(a - 3, bone).toBeGreaterThan(f.aPost);
      const g = geometry(bone);
      for (const l of [-0.7, -0.35, 0, 0.35, 0.7]) expect(insideMesh(g, fromLocal(f, [l * f.halfWidth, u, a])), `${bone} ${l}`).toBe(true);
    }
  });
});
