import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { anteriorTibialStressFracture, fractureAxes, fragmentAt } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("脛骨の前の皮質の疲労骨折 (%s)", (side) => {
  const spec = anteriorTibialStressFracture(side);
  const f = fractureAxes(atlas, spec)!;
  const at = (p: Local) => fragmentAt(spec, f, fromLocal(f, p));
  const crest = side === "L" ? 26 : 30;
  const nail = (i: number) => toLocal(f, atlas.landmarks.get(`tibial_nail${i}_${side}`)!.position);
  it("前の縁だけに入り、髄腔とうしろの皮質には届かない", () => {
    expect(insideMesh(geometry(`tibia_${side}`), fromLocal(f, [13, -170, crest - 1]))).toBe(true);
    expect(insideMesh(geometry(`tibia_${side}`), fromLocal(f, [13, -170, crest + 1]))).toBe(false);
    expect(at([13, -170, crest - 1])).toBe(0);
    expect(at([8, -170, 5])).toBe(-1);
  });
  it("髄内釘 (半径 5 mm) は、ひびのうしろを通る", () => {
    const [a, b] = [nail(3), nail(4)];
    const t = (-170 - a[1]) / (b[1] - a[1]);
    expect(a[2] + (b[2] - a[2]) * t + 5).toBeLessThan(crest - 7);
    expect(a[1]).toBeGreaterThan(-170);
    expect(b[1]).toBeLessThan(-170);
  });
});
