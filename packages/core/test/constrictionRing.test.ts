import { describe, expect, it } from "vitest";
import { type ConstrictionStage, constrictionLines, constrictionSkin, girth, RING_AT } from "../src/constrictionRing";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { fingerAt } from "../src/syndactyly";
import { atlas, geometry, isInside } from "./helpers";

const f = limbAxes(atlas, "metacarpal4_L")!;
const r = (stage: ConstrictionStage, t: number, q = Math.PI / 2) => fingerAt(1, t).r * girth(stage, 1, t, q);

describe("絞扼輪症候群", () => {
  it("くびれは骨より外にあり、2 型では先がむくむ", () => {
    const g = geometry("finger4_L");
    for (let k = 0; k < 12; k++) {
      const [c, q] = [fingerAt(1, RING_AT), (k * Math.PI) / 6];
      const p = c.c.map((v, i) => v + r("edema", RING_AT, q) * (Math.cos(q) * c.radial[i] + 0.94 * Math.sin(q) * c.dorsal[i])) as [number, number, number];
      expect(isInside(g, fromLocal(f, p)), `${k}`).toBe(false);
    }
    expect(r("ring", RING_AT)).toBeLessThan(0.8 * r("normal", RING_AT));
    expect(r("edema", 0.78)).toBeGreaterThan(1.25 * r("ring", 0.78));
    expect(r("edema", RING_AT - 0.08)).toBeCloseTo(r("normal", RING_AT - 0.08), 1);
  });

  it("1 回目の手術のあとは、橈側のくびれだけがなくなる", () => {
    expect(girth("first", 1, RING_AT, 0)).toBeGreaterThan(0.97);
    expect(girth("first", 1, RING_AT, Math.PI)).toBeCloseTo(girth("edema", 1, RING_AT, Math.PI));
    expect(girth("closed", 1, RING_AT, Math.PI)).toBeGreaterThan(0.97);
  });

  it("どの状態でも面の番号と色がそろい、線は手術の段階だけにある", () => {
    for (const s of ["normal", "ring", "edema", "fused", "amputated", "marked", "opened", "first", "closed"] as const) {
      const m = constrictionSkin(s);
      expect(m.kinds).toHaveLength(m.positions.length);
      expect(m.index.reduce((a, b) => Math.max(a, b), 0)).toBeLessThan(m.positions.length);
      expect(m.positions.flat().every(Number.isFinite), s).toBe(true);
      expect(m.kinds.includes("raw")).toBe(s === "opened");
      expect(constrictionLines(s).length).toBe({ marked: 2, first: 1, closed: 1 }[s as string] ?? 0);
    }
  });
});
