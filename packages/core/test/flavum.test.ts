import { describe, expect, it } from "vitest";
import { below, toLocal, vertebraFrame } from "../src/anatomy";
import { flavumColumns, flavumHalf } from "../src/flavum";
import { atlas, geometry } from "./helpers";

describe("flavum attachment", () => {
  for (const joint of ["L3", "L4", "C4", "C5", "T10"]) {
    it(`${joint}: spans from the lower half of the upper lamina to the upper edge of the lower lamina`, () => {
      const lower = below(joint)!;
      const fu = vertebraFrame(atlas, joint)!;
      const fl = vertebraFrame(atlas, lower)!;
      const cols = flavumColumns(fu, geometry(joint), fl, geometry(lower));
      expect(cols.length).toBeGreaterThanOrEqual(7);
      for (const c of cols) {
        const [top, , edge] = c.upper.map((p) => toLocal(fu, p));
        // 上位椎弓の前面: 脊柱管の後ろ側
        expect(edge[2]).toBeLessThan(fu.aPost - 2);
        expect(top[1]).toBeGreaterThan(edge[1]);
        // 下位椎弓の上縁は上位椎弓の下縁より下で、離れすぎない。
        // 胸椎や外側の関節突起は瓦状に重なるので、少し上にくるときは上位椎弓の前に入り込んでいる
        const lo = toLocal(fu, c.lower);
        expect(lo[1]).toBeLessThan(edge[1] + 8);
        if (lo[1] > edge[1]) expect(lo[2]).toBeGreaterThan(edge[2]);
        expect(edge[1] - lo[1]).toBeLessThan(fu.height);
        expect(lo[2]).toBeLessThan(fu.aPost);
      }
    });
  }

  it("one side only (TLIF): the kept half lies on that side and reaches the midline", () => {
    const fu = vertebraFrame(atlas, "L4")!;
    const cols = flavumColumns(fu, geometry("L4"), vertebraFrame(atlas, "L5")!, geometry("L5"));
    expect(flavumHalf(cols)).toHaveLength(cols.length);
    for (const side of ["L", "R"] as const) {
      const half = flavumHalf(cols, side);
      expect(half.length).toBe((cols.length + 1) / 2);
      const ls = half.map((c) => toLocal(fu, c.upper[2])[0]);
      // 患者の左が +l。正中の列は両側に残る
      for (const l of ls) expect(side === "L" ? l : -l).toBeGreaterThan(-1);
      expect(Math.min(...ls.map(Math.abs))).toBeLessThan(1);
    }
  });
});
