import type { CutPlane } from "./deform";
import { MARROW_TINT } from "./ciernyMader";
import type { FractureSpec, FragmentSpec } from "./scene";
import type { Side } from "./types";

/**
 * 大腿骨近位の髄腔の形の Dorr 分類。前の半分を外して、髄腔と見立てた所に色を付ける。大腿骨の座標系 (l: 外側, u: 上, a: 前。mm)。
 * 骨のモデルに髄腔はない。幅は、髄腔と小転子の高さの幅の比 (CC 比: A < 0.5、B 0.5〜0.75、C > 0.75) に合うように決めた例 (推定)
 */
export type DorrType = "A" | "B" | "C";
/** calcar: 小転子の中央の高さの幅、isthmus: その 10 cm 下の幅 (mm) */
export const DORR: Record<DorrType, { calcar: number; isthmus: number }> = {
  A: { calcar: 24, isthmus: 10.5 },
  B: { calcar: 22, isthmus: 13.2 },
  C: { calcar: 22, isthmus: 17.5 },
};
/** 小転子の中央の高さ */
const TROCHANTER = -32;
/** 10 cm 下での骨幹の外側の幅。モデルから測った値 */
export const DORR_SHAFT = 27.3;

export function dorrFemur(side: Side, type: DorrType): FractureSpec {
  const { calcar, isthmus } = DORR[type];
  const slope = (calcar - isthmus) / 200;
  const c = Math.hypot(1, slope);
  const bottom = TROCHANTER - 100;
  const front: CutPlane = { n: [0, 0, 1], k: -4 };
  const depth: CutPlane[] = [{ n: [0, 0, 1], k: -9 }];
  /** 上へ行くほど広い所。l の幅の半分は isthmus / 2 + slope × (u - bottom) */
  const flare: CutPlane[] = [1, -1].map((x) => ({ n: [x / c, slope / c, 0], k: (slope * bottom - isthmus / 2) / c }));
  const straight: CutPlane[] = [1, -1].map((x) => ({ n: [x, 0, 0], k: -isthmus / 2 }));
  const part = (planes: CutPlane[]): FragmentSpec => ({ planes: [...planes, ...depth], tint: MARROW_TINT });
  return {
    bone: `femur_${side}`,
    osteotomy: true,
    fragments: [
      { planes: [front, { n: [0, 1, 0], k: bottom - 60 }], removed: true },
      part([...flare, { n: [0, 1, 0], k: bottom }, { n: [0, -1, 0], k: 14 }]),
      part([...straight, { n: [0, -1, 0], k: -bottom - 0.01 }, { n: [0, 1, 0], k: bottom - 60 }]),
      { planes: [] },
    ],
  };
}
