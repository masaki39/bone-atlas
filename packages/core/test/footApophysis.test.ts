import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { calcanealApophysis, fractureAxes, fracturedPoint, fragmentAt, kohlerDisease } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry } from "./helpers";

const dot = (a: Local, b: Local) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const points = (bone: string): Local[] => {
  const { positions } = geometry(bone);
  return Array.from({ length: positions.length / 3 }, (_, i) => [positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]] as Local);
};

describe.each(["L", "R"] as Side[])("足の骨端症 (%s)", (side) => {
  it("ケーラー病: 舟状骨は前後に薄くなり、ほかの向きはほとんど変わらない", () => {
    const spec = kohlerDisease(side);
    const f = fractureAxes(atlas, spec)!;
    const bone = `navicular_${side}`;
    const span = (ps: Local[], n: Local) => { const v = ps.map((p) => dot(n, toLocal(f, p))); return Math.max(...v) - Math.min(...v); };
    const before = points(bone);
    const after = before.map((p) => fracturedPoint([spec], atlas, bone, p) as Local);
    const n = spec.fragments[0].planes[0].n as Local;
    expect(span(before, n) - span(after, n)).toBeCloseTo(5, 0);
    expect(Math.abs(span(before, [1, 0, 0]) - span(after, [1, 0, 0]))).toBeLessThan(1.5);
  });
  it("セーバー病: 帯は踵骨のうしろ寄りにあり、アキレス腱と足底腱膜の付着部は骨端の側に残る", () => {
    const spec = calcanealApophysis(side, true);
    const f = fractureAxes(atlas, spec)!;
    const { n, k } = spec.fragments[0].planes[0];
    for (const id of ["achilles11", "plantar_fascia3_1"]) expect(dot(n as Local, toLocal(f, atlas.landmarks.get(`${id}_${side}`)!.position)), id).toBeGreaterThan(k + 1.8);
    // 帯の中の骨の表面の点は、帯の骨片に入る
    expect(fragmentAt(spec, f, fromLocal(f, [0, -23, (-0.5 * 23 * -1 - (k + 0.9)) / 0.866]))).toBe(0);
    // 距骨と向き合う関節面は踵骨の本体に残る
    expect(dot(n as Local, toLocal(f, atlas.landmarks.get(`calcaneal_facet_${side}`)!.position))).toBeLessThan(k);
  });
});
