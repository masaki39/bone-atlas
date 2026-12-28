import { describe, expect, it } from "vitest";
import { calfSection } from "../src/calfStrain";

const lowest = (p: [number, number][]) => Math.min(...p.map(([, y]) => y));

describe("calfSection", () => {
  it("血腫は 2 度から現れ、1 度はむくみだけ", () => {
    expect(calfSection("normal").edema).toHaveLength(0);
    expect(calfSection("grade1").edema).toHaveLength(1);
    expect(calfSection("grade1").hematoma).toHaveLength(0);
    expect(calfSection("grade2").hematoma).toHaveLength(1);
  });
  it("完全に切れると腓腹筋の端が上へ縮む", () => {
    const end = (s: Parameters<typeof calfSection>[0]) => lowest(calfSection(s).muscle[0]);
    expect(end("grade2")).toBe(end("normal"));
    expect(end("grade3")).toBeGreaterThan(end("normal") + 30);
  });
  it("血腫が間に広がると、腓腹筋が後ろへ押される", () => {
    const back = (s: Parameters<typeof calfSection>[0]) => Math.min(...calfSection(s).muscle[0].map(([z]) => z));
    expect(back("spread")).toBeLessThan(back("normal") - 1);
  });
});
