import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fracturedPoint, kneeTibia, limbAxes, looseTibialTray } from "../src/fracture";
import type { Side } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const OA = { varus: 5, narrowing: 3, correction: 2 };

describe.each(["L", "R"] as Side[])("人工膝関節の脛骨の部品のゆるみ (%s)", (side) => {
  const f = limbAxes(atlas, `tibia_${side}`)!;
  const ankle = atlas.landmark(`ankle_center_${side}`).position;
  const at = (specs: ReturnType<typeof kneeTibia>) => fracturedPoint(specs, atlas, `tibia_${side}`, ankle);
  const normal = at(kneeTibia(side, { ...OA, stage: "implant" }));

  it("沈むと、脛骨は決めた角度だけ内反する", () => {
    const [p, q] = [normal, at(looseTibialTray(side, 6, "loose", OA))].map((x) => toLocal(f, x));
    const angle = (v: number[]) => (Math.atan2(v[0] - 34, -v[1]) * 180) / Math.PI;
    expect(angle(p) - angle(q)).toBeGreaterThan(5.5);
    expect(angle(p) - angle(q)).toBeLessThan(6.5);
  });

  it("部品を抜いたあとと再置換のあとは、はじめの人工関節と同じ向きに戻る", () => {
    for (const stage of ["open", "revised"] as const) expect(distance(at(looseTibialTray(side, 6, stage, OA)), normal)).toBeLessThan(0.001);
  });

  it("内側の骨は、外側より深く欠ける", () => {
    const { n, k } = looseTibialTray(side, 6, "open", OA)[0].fragments[2].planes[0];
    const height = (l: number) => (k - n[0] * l) / n[1];
    const old = kneeTibia(side, { ...OA, stage: "implant" })[0].fragments[2].planes[0];
    const before = (l: number) => (old.k - old.n[0] * l) / old.n[1];
    expect(before(34) - height(34)).toBeCloseTo(1.5, 0);
    expect(before(-34) - height(-34)).toBeGreaterThan(7);
    expect(before(-34) - height(-34)).toBeLessThan(10);
  });
});
