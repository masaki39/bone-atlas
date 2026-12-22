import { describe, expect, it } from "vitest";
import { dirFromLocal, fromLocal, toLocal, vertebraFrame } from "../src/anatomy";
import { morphPoint, morphRefinement } from "../src/deform";
import { rayDistances } from "../src/discfit";
import { refineMesh } from "../src/refine";
import type { MorphSpec } from "../src/scene";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("refineMesh", () => {
  it("splits long edges without opening gaps", () => {
    // 四面体。全部の辺が 1 回ずつ割れる
    const g = { positions: new Float32Array([0, 0, 0, 10, 0, 0, 0, 10, 0, 0, 0, 10]), index: [0, 2, 1, 0, 1, 3, 1, 2, 3, 0, 3, 2] };
    const r = refineMesh(g, (p) => p[0] < 4, 3);
    const edges = new Map<string, number>();
    for (let i = 0; i < r.index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const [p, q] = [r.index[i + a], r.index[i + b]];
      edges.set(`${p},${q}`, (edges.get(`${p},${q}`) ?? 0) + 1);
    }
    // 閉じた面: どの辺も、逆向きの辺とちょうど 1 本ずつ組になる
    for (const [k, n] of edges) {
      expect(n).toBe(1);
      expect(edges.get(k.split(",").reverse().join())).toBe(1);
    }
    expect(r.index.length).toBeGreaterThan(g.index.length * 4);
  });

  it("the drawn burst fragment protrudes as far as the measured canal wall", () => {
    const f = vertebraFrame(atlas, "L1")!;
    const spec: MorphSpec = { bone: "L1", kind: "burst", amount: 0.4, retropulsion: 6 };
    const { inside, maxEdge } = morphRefinement(spec, f)!;
    const g = refineMesh(geometry("L1"), inside, maxEdge);
    for (let i = 0; i < g.positions.length; i += 3) g.positions.set(morphPoint(spec, f, [g.positions[i], g.positions[i + 1], g.positions[i + 2]]), i);
    const wall = toLocal(f, morphPoint(spec, f, atlas.landmark("L1_canal_ant").position));
    // 椎体の中から後ろへ引いた光線が出る所
    const from: Vec3 = [wall[0], wall[1], 0];
    const d = rayDistances(g, fromLocal(f, from), dirFromLocal(f, [0, 0, -1]))[0];
    expect(Math.abs(-d - wall[2])).toBeLessThan(0.7);
  });
});
