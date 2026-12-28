import { describe, expect, it } from "vitest";
import { inside } from "../src/crossSection";
import { MOREL_PORTS, morelSection } from "../src/morelLavallee";

const right = (p: [number, number][]) => Math.max(...p.map(([x]) => x));

describe("morelSection", () => {
  it("液がたまると皮膚が外へふくらみ、治ると元の位置に戻る", () => {
    const at = (s: Parameters<typeof morelSection>[0]) => right(morelSection(s).skin.flat());
    expect(at("fluid")).toBeGreaterThan(at("normal") + 8);
    expect(at("healed")).toBeCloseTo(at("normal"), 5);
  });
  it("脂肪のかけらは液の中にある", () => {
    const s = morelSection("fluid");
    for (const p of s.lobules.flat()) expect(s.fluid.some((q) => inside(p, q))).toBe(true);
  });
  it("はがれると血管が切れ、手術では 2 か所を開く", () => {
    expect(morelSection("sheared").vessels.length).toBeGreaterThan(morelSection("normal").vessels.length);
    expect(morelSection("drained").skin).toHaveLength(MOREL_PORTS.length + 1);
  });
});
