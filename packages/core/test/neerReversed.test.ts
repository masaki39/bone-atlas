import { describe, expect, it } from "vitest";
import { neerFracture, neerReversed, RSA, RSA_OPENING, TUBEROSITY_CERCLAGE } from "../src/fracture";

describe("骨折に対する反転型人工肩関節", () => {
  it("骨頭を取り出すだけの段階は、4 パート骨折と同じ位置のまま", () => {
    const [a, b] = [neerFracture("L", "four"), neerReversed("L", "headless")];
    expect(b.fragments[0].removed).toBe(true);
    expect(b.fragments.map((f) => f.shift)).toEqual(a.fragments.map((f) => f.shift));
  });
  it("最後は骨幹と結節が同じだけ動き、受け皿が球に合う", () => {
    const kept = neerReversed("L", "fixed").fragments.filter((f) => !f.removed).map((f) => f.shift!);
    expect(kept).toHaveLength(3);
    for (const s of kept) expect(s).toEqual(kept[0]);
    // 受け皿の底から、球の半径と受け皿の厚さだけ離れた所が球の中心
    RSA.center.forEach((c, i) => expect(kept[0][i] + RSA.tray[i] + RSA_OPENING[i] * (RSA.radius + RSA.thickness)).toBeCloseTo(c, 6));
  });
  it("糸は受け皿の下を通る", () => {
    for (const ring of TUBEROSITY_CERCLAGE) for (const p of ring) expect(p.reduce((s, x, i) => s + (x - RSA.tray[i]) * RSA_OPENING[i], 0)).toBeLessThan(8);
  });
});
