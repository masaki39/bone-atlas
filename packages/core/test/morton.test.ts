import { describe, expect, it } from "vitest";
import { atlas } from "./helpers";

describe("Morton neuroma", () => {
  for (const s of ["L", "R"] as const) {
    const at = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const lateral = (id: string) => at(id)[0] * (s === "L" ? 1 : -1);

    it(`${s}: 神経は第3・4 中足骨頭のあいだで、深横中足靱帯の足底側を通る`, () => {
      const [a, b] = [at("transverse_metatarsal3_a"), at("transverse_metatarsal3_b")];
      const nerve = at("morton_nerve5");
      expect(lateral("morton_nerve5")).toBeGreaterThan(lateral("transverse_metatarsal3_a"));
      expect(lateral("morton_nerve5")).toBeLessThan(lateral("transverse_metatarsal3_b"));
      expect(nerve[1]).toBeLessThan(Math.min(a[1], b[1]) - 1.5);
    });

    it(`${s}: 幹の先で 2 本に分かれ、第3趾側と第4趾側へ離れていく`, () => {
      expect(at("morton_branch_a1")).toEqual(at("morton_branch_b1"));
      const gap = [2, 3, 4, 5].map((i) => lateral(`morton_branch_b${i}`) - lateral(`morton_branch_a${i}`));
      for (const g of gap) expect(g).toBeGreaterThan(1);
      expect(at("morton_branch_a5")[2]).toBeGreaterThan(at("morton_nerve7")[2]);
    });
  }
});
