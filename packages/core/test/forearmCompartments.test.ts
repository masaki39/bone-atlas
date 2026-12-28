import { describe, expect, it } from "vitest";
import { inside, polygonArea } from "../src/crossSection";
import { forearmSection, FOREARM_COMPARTMENTS } from "../src/forearmCompartments";

const center = (p: [number, number][]): [number, number] => [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length) as [number, number];

describe("forearmSection", () => {
  it("puts each nerve in its compartment", () => {
    const { muscles, nerves } = forearmSection("normal");
    const [, , superficialRadial, anteriorInterosseous, posteriorInterosseous] = nerves.map(center);
    expect(inside(superficialRadial, muscles.lateral)).toBe(true);
    expect(inside(anteriorInterosseous, muscles.deepVolar)).toBe(true);
    expect(inside(posteriorInterosseous, muscles.dorsal)).toBe(true);
  });
  it("swells every compartment, and opens the skin on two sides", () => {
    const [normal, swollen, released] = (["normal", "swollen", "released"] as const).map(forearmSection);
    for (const c of FOREARM_COMPARTMENTS) expect(polygonArea(swollen.muscles[c])).toBeGreaterThan(polygonArea(normal.muscles[c]));
    expect(normal.skin).toHaveLength(1);
    expect(released.skin).toHaveLength(2);
  });
});
