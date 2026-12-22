import { epiduralMass } from "../src/opll";
import { describe, expect, it } from "vitest";
import { opllMasses, opllSection, opllTaper } from "../src/opll";

const V = ["C2", "C3", "C4", "C5", "C6"];

describe("OPLL shape", () => {
  it("is thickest in the midline and thins out to both edges and both ends", () => {
    expect(opllSection(0)).toBe(1);
    expect(opllSection(1)).toBeCloseTo(0);
    expect(opllSection(-1)).toBeCloseTo(0);
    expect(opllSection(0.7)).toBeLessThan(0.4);
    expect(opllTaper(0, 0.3)).toBe(0);
    expect(opllTaper(1, 0.3)).toBe(0);
    expect(opllTaper(0.5, 0.3)).toBe(1);
  });

  it("types: continuous is one mass, segmental one per body, mixed both, circumscribed one disc level", () => {
    const bones = (type: Parameters<typeof opllMasses>[0], v = V) => opllMasses(type, v, 6).map((m) => [...new Set(m.stations.map((s) => s.bone))]);
    expect(bones("continuous")).toEqual([V]);
    expect(bones("segmental")).toEqual(V.map((b) => [b]));
    expect(bones("mixed")).toEqual([["C2", "C3", "C4"], ["C5"], ["C6"]]);
    expect(bones("circumscribed")).toEqual([["C4", "C5"]]);
    expect(bones("circumscribed", ["C4", "C5", "C6"])).toEqual([["C5", "C6"]]);
  });

  it("never exceeds the requested thickness", () => {
    for (const t of ["continuous", "segmental", "mixed", "circumscribed"] as const) {
      for (const m of opllMasses(t, V, 6)) for (const s of m.stations) expect(s.thickness).toBeLessThanOrEqual(6);
    }
  });
});

describe("epidural collection", () => {
  it("is thickest in the middle and never thicker than asked", () => {
    const m = epiduralMass(["C6", "C7", "T1", "T2"], 6).map((x) => x.thickness);
    expect(Math.max(...m)).toBeLessThanOrEqual(6);
    expect(m[1]).toBeGreaterThan(m[0]);
    expect(m[2]).toBeGreaterThan(m[3]);
  });
});
