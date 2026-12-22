import { describe, expect, it } from "vitest";
import { SCENARIOS } from "../src/scenarios";
import { cordRadius, duraRadius } from "../src/three/soft";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry } from "./helpers";

const mid = (v: string): Vec3 => {
  const a = atlas.point(`${v}_canal_ant`);
  const b = atlas.point(`${v}_canal_post`);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
};

describe("dural sac", () => {
  it("leaves the normal lumbar canal open (does not touch the bone)", () => {
    const levels = ["L1", "L2", "L3", "L4", "L5"];
    const geoms = Object.fromEntries(levels.map((v) => [v, geometry(v)]));
    let minClear = Infinity;
    for (let i = 0; i < levels.length - 1; i++) {
      const [a, b] = [mid(levels[i]), mid(levels[i + 1])];
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const p: Vec3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const d = Math.min(distanceToSurface(geoms[levels[i]], p), distanceToSurface(geoms[levels[i + 1]], p));
        // 管の半径は高位のあいだで線形に変わる
        minClear = Math.min(minClear, d - (duraRadius(levels[i]) * (1 - t) + duraRadius(levels[i + 1]) * t));
      }
    }
    // 以前の半径 7 mm では骨に食い込んでいた (余裕 −0.6 mm)
    expect(minClear).toBeGreaterThan(0.5);
  });

  it("leaves the normal cervical canal open, with the cord inside the dural sac", () => {
    const levels = ["C2", "C3", "C4", "C5", "C6", "C7", "T1"];
    const geoms = Object.fromEntries(levels.map((v) => [v, geometry(v)]));
    let minClear = Infinity;
    for (let i = 0; i < levels.length - 1; i++) {
      const [a, b] = [mid(levels[i]), mid(levels[i + 1])];
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const p: Vec3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const d = Math.min(distanceToSurface(geoms[levels[i]], p), distanceToSurface(geoms[levels[i + 1]], p));
        // 管の半径は高位のあいだで線形に変わる
        minClear = Math.min(minClear, d - (duraRadius(levels[i]) * (1 - t) + duraRadius(levels[i + 1]) * t));
      }
    }
    // 以前の半径 7.2 mm では骨に 2 mm 以上食い込んでいた
    expect(minClear).toBeGreaterThan(0.5);
    for (const v of ["C3", "C5", "C7"]) expect(cordRadius(v)).toBeLessThan(duraRadius(v));
  });

  it("leaves the normal thoracic canal open, with the cord inside the dural sac", () => {
    const levels = ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12", "L1"];
    const geoms = Object.fromEntries(levels.map((v) => [v, geometry(v)]));
    let minClear = Infinity;
    for (let i = 0; i < levels.length - 1; i++) {
      const [a, b] = [mid(levels[i]), mid(levels[i + 1])];
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const p: Vec3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const d = Math.min(distanceToSurface(geoms[levels[i]], p), distanceToSurface(geoms[levels[i + 1]], p));
        minClear = Math.min(minClear, d - (duraRadius(levels[i]) * (1 - t) + duraRadius(levels[i + 1]) * t));
      }
    }
    // 以前の半径 6.2 mm では T3/4 で骨まで 0.1 mm しかなかった (中心線から骨まで 6.3 mm)
    expect(minClear).toBeGreaterThan(0.5);
    for (const v of ["T1", "T6", "T12"]) expect(cordRadius(v)).toBeLessThan(duraRadius(v) - 1);
  });

  it("the thoracic cord is thinner than the cervical cord (no step at C7/T1)", () => {
    // 以前は胸髄が 4 mm で、C7/T1 で 3.6 → 4 mm と太くなっていた
    expect(cordRadius("T1")).toBeLessThanOrEqual(cordRadius("C7"));
    for (const v of ["T2", "T6", "T9"]) expect(cordRadius(v)).toBeLessThan(cordRadius("C5"));
    // 腰膨大 (T11–T12) は中位胸髄より太い
    expect(cordRadius("T12")).toBeGreaterThan(cordRadius("T6"));
    // 胸椎の黄色靱帯骨化でも、圧迫された脊髄は硬膜管の中にある
    const s = SCENARIOS.find((x) => x.id === "thoracic-oyl")!;
    const comp = Object.entries(s.after.soft?.cordCompression ?? {});
    expect(comp.length).toBeGreaterThan(0);
    for (const [v, k] of comp) expect(cordRadius(v) * k).toBeLessThan(duraRadius(v, k));
  });

  it("cervical myelopathy still narrows the cord after compression", () => {
    const s = SCENARIOS.find((x) => x.id === "cervical-myelopathy")!;
    expect(s.before.soft?.cordCompression ?? {}).toEqual({});
    const c5 = s.after.soft?.cordCompression?.C5;
    expect(c5).toBeDefined();
    expect(duraRadius("C5", c5)).toBeLessThan(duraRadius("C5") * 0.7);
  });

  it("degenerative spondylolisthesis: open before the slip, narrowed after", () => {
    const s = SCENARIOS.find((x) => x.id === "degenerative-spondylolisthesis")!;
    expect(s.before.soft?.cordCompression ?? {}).toEqual({});
    expect(s.before.soft?.flavum ?? []).toEqual([]);
    const after = s.after.soft?.cordCompression?.L4;
    expect(after).toBeDefined();
    expect(duraRadius("L4", after)).toBeLessThan(duraRadius("L4") * 0.6);
  });
});
