import { describe, expect, it } from "vitest";
import { KNEE_POUCH } from "../src/kneePouch";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { isPosterior, pouchPoint, tuftHeight, tufts } from "../src/tgct";

describe("膝の腱滑膜巨細胞腫", () => {
  it("限局型は少数のかたまり、びまん型は前もうしろも覆う。うしろだけを残すと前は消える", () => {
    const [one, all, back] = (["localized", "diffuse", "posterior"] as const).map(tufts);
    expect(tufts("none")).toEqual([]);
    expect(all.length).toBeGreaterThan(one.length * 20);
    expect(all.some(([, angle]) => isPosterior(angle))).toBe(true);
    expect(all.some(([, angle]) => !isPosterior(angle))).toBe(true);
    expect(back.every((t) => isPosterior(t[1]) && all.includes(t))).toBe(true);
    // 膝蓋骨の前には付かない
    for (const [row, angle] of all) expect(row > 1.5 && row < 4 && angle > 60 && angle < 120).toBe(false);
  });

  it("袋の面の点は、段の高さでもとの形と合い、外への向きは単位ベクトル", () => {
    KNEE_POUCH.forEach(([u, w, , front], row) => {
      const side = pouchPoint(row, 0).p;
      expect([side[0], side[1]].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([w, u]);
      expect(pouchPoint(row, 90).p[2]).toBeCloseTo(front);
      const { out } = pouchPoint(row, 40);
      expect(Math.hypot(...out)).toBeCloseTo(1);
    });
  });

  it("盛り上がりは中心で最も高く、縁で 0 になる", () => {
    const c = [{ p: [0, 0, 0] as [number, number, number], radius: 5, shade: 0.5 }];
    expect(tuftHeight([0, 0, 0], c).height).toBeCloseTo(4);
    expect(tuftHeight([4.99, 0, 0], c).height).toBeLessThan(0.4);
    expect(tuftHeight([7, 0, 0], c)).toMatchObject({ inside: -2, height: 0 });
  });

  it("手術は疾患の状態から始まる", () => {
    expect(SCENARIO_BY_ID["tgct-synovectomy-knee"].before).toEqual(SCENARIO_BY_ID["tenosynovial-giant-cell-tumor-knee"].after);
  });
});
