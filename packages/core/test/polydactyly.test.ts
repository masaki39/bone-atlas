import { describe, expect, it } from "vitest";
import { fromLocal, type Local, toLocal } from "../src/anatomy";
import { fracturedPoint, limbAxes } from "../src/fracture";
import { duplicatedThumb, EXTRA_THUMB, extraThumbPoint, HEAD_TRIM, POLYDACTYLY_WIRE, RADIAL_FLAP, reconstructedThumb, THUMB_PARTS, thumbPartTriangles, type WasselType } from "../src/polydactyly";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "thumbAxis_R")!;
const [finger, mc] = [geometry("finger1_R"), geometry("metacarpal1_R")];
const TYPES = [1, 2, 3, 4, 5, 6, 7] as WasselType[];
const pointsOf = (type: WasselType) => EXTRA_THUMB[type].parts.map((part) => {
  const g = THUMB_PARTS[part.part].bone === "finger1" ? finger : mc;
  const all: Local[] = [];
  for (let i = 0; i < g.positions.length; i += 3) {
    all.push(toLocal(f, [g.positions[i], g.positions[i + 1], g.positions[i + 2]] as Vec3) as Local);
  }
  return [...new Set(thumbPartTriangles(part.part, all, g.index))].map((i) => extraThumbPoint(type, part, all[i]));
});
/** 余った母指の点のうち、残る母指 (動かしたあと) の中に入るもの */
const buried = (type: WasselType) => {
  // 骨のほうを動かすかわりに、動いた骨の面に対して調べる
  const spec = duplicatedThumb("R", type);
  const moved = { index: finger.index, positions: [] as number[] };
  for (let i = 0; i < finger.positions.length; i += 3) moved.positions.push(...fracturedPoint(spec, atlas, "finger1_R", [finger.positions[i], finger.positions[i + 1], finger.positions[i + 2]] as Vec3));
  const all = pointsOf(type).flat();
  return all.filter((p) => { const w = fromLocal(f, p) as Vec3; return signedDepth(moved, w) > 0.7 || signedDepth(mc, w) > 0.7; }).length;
};

describe("母指多指症", () => {
  it("偶数の型は骨が分かれていて、奇数の型 (I・III・V) は根元でつながる", () => {
    for (const t of [2, 4, 6, 7] as WasselType[]) expect(buried(t), `${t}`).toBe(0);
    for (const t of [1, 3, 5] as WasselType[]) expect(buried(t), `${t}`).toBeGreaterThan(3);
  });

  it("余った母指は橈側へ出て、骨の数が型に合う", () => {
    expect(TYPES.map((t) => EXTRA_THUMB[t].parts.length)).toEqual([1, 1, 2, 2, 3, 3, 3]);
    for (const t of TYPES) {
      const tip = pointsOf(t).at(-1)!.reduce((a, p) => (p[1] < a[1] ? p : a));
      expect(tip[0], `${t}`).toBeGreaterThan(0); // もとの母指の先は l = -6 付近
    }
  });

  it("鋼線が末節骨・基節骨・中手骨の中を通る", () => {
    const { tip, end } = POLYDACTYLY_WIRE;
    const at = (u: number) => fromLocal(f, tip.map((x, i) => x + ((end[i] - x) * (u - tip[1])) / (end[1] - tip[1])) as Local) as Vec3;
    for (const u of [-48, -42, -36, -24, -18, -12, -6]) expect(signedDepth(finger, at(u)), `${u}`).toBeGreaterThan(0.45);
    for (const u of [4, 8, 12, 16, 18]) expect(signedDepth(mc, at(u)), `${u}`).toBeGreaterThan(0.45);
  });

  it("再建では母指がもとの向きに戻り、作り直した靱帯は骨の外にある", () => {
    const p = fromLocal(f, [-3, -20, 0]) as Vec3;
    fracturedPoint(reconstructedThumb("R"), atlas, "finger1_R", p).forEach((x, i) => expect(x).toBeCloseTo(p[i], 6));
    expect(HEAD_TRIM).toBeLessThan(7.8);
    for (const { p: q } of RADIAL_FLAP) for (const g of [finger, mc]) if (q[0] > HEAD_TRIM) expect(signedDepth(g, fromLocal(f, q) as Vec3), q.join()).toBeLessThan(q[1] > -1 && g === mc ? 2 : 0.6);
  });
});
