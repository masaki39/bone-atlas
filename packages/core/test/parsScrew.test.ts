import { describe, expect, it } from "vitest";
import { vertebraFrame } from "../src/anatomy";
import { classifyPoint } from "../src/deform";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("pars screws", () => {
  it.each(["L", "R"])("%s: runs inside L5 from the lamina across the defect", (side) => {
    const [a, b] = ["entry", "tip"].map((e) => atlas.landmark(`L5_pars_screw_${e}_${side}`).position);
    const f = vertebraFrame(atlas, "L5")!;
    const at = (t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    // 刺入点は骨の表面なので、少し中から確かめる
    for (let t = 0.08; t < 1; t += 0.04) expect(insideMesh(geometry("L5"), at(t)), `t ${t.toFixed(2)}`).toBe(true);
    const labels = Array.from({ length: 60 }, (_, i) => classifyPoint({ bone: "L5", kind: "parsDefect" }, f, at(i / 59)));
    expect([...new Set(labels)]).toEqual(["lowerSeg", "removed", "keep"]);
  });
});
