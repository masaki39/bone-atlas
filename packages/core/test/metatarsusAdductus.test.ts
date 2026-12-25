import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { ADDUCTUS, adductusGraft, limbAxes, metatarsusAdductus } from "../src/fracture";
import { atlas, geometry, signedDepth } from "./helpers";

describe("内転足", () => {
  it("中足骨から先だけが内を向く", () => {
    const list = metatarsusAdductus("L");
    expect(list).toHaveLength(10);
    expect(list.every((f) => /^(metatarsal|toe)/.test(f.bone))).toBe(true);
    for (const f of list) expect(f.fragments[0].rotate![1]).toBeCloseTo(-ADDUCTUS.angle);
  });

  it("骨切りのあとは、どの列も同じ角度だけ外へ戻る", () => {
    for (const f of metatarsusAdductus("L", "corrected").filter((x) => /^metatarsal/.test(x.bone))) expect(f.fragments[0].rotate![1]).toBeCloseTo(ADDUCTUS.correction - ADDUCTUS.angle);
  });

  it("立方骨の 2 つの切り口は、閉じると合う", () => {
    const [distal, proximal] = metatarsusAdductus("L", "corrected").find((f) => f.bone === "cuboid_L")!.fragments;
    const t = (ADDUCTUS.correction * Math.PI) / 180;
    const [l, , a] = distal.planes[0].n;
    const turned = [l * Math.cos(t) + a * Math.sin(t), a * Math.cos(t) - l * Math.sin(t)];
    expect(turned[0]).toBeCloseTo(-proximal.planes[0].n[0]);
    expect(turned[1]).toBeCloseTo(-proximal.planes[0].n[2]);
  });

  it("はめる骨の輪郭は、左右とも内側楔状骨の断面に合う", () => {
    for (const side of ["L", "R"] as const) {
      const f = limbAxes(atlas, `heel_${side}`)!;
      for (const p of adductusGraft()[0]) expect(Math.abs(signedDepth(geometry(`cuneiform1_${side}`), fromLocal(f, p)))).toBeLessThan(side === "L" ? 2 : 5);
    }
  });
});
