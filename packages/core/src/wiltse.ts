import type { Local } from "./anatomy";
import type { CutPlane } from "./deform";
import { discHeight, mergePoses, spondylolisthesis } from "./pose";
import type { FractureSpec, FragmentSpec, SceneSpec } from "./scene";

/**
 * すべり症の原因で分ける Wiltse 分類。I: 先天性の形成不全、IIA: 関節突起間部の分離、IIB: 間部が延びる、III: 変性、IV: 間部以外の骨折、V: 腫瘍や骨の病気。
 * III は多く見られる L4/5、ほかは L5/S1 で描く。切る面・すべりの量・色を付ける範囲は推定
 */
export type WiltseType = "I" | "IIA" | "IIB" | "III" | "IV" | "V";
/** 原因のある所に付ける色 */
export const WILTSE_TINT = "#e59a3c";
/** すべり率 (骨を動かす量、%) */
export const WILTSE_SLIP: Record<WiltseType, number> = { I: 35, IIA: 35, IIB: 30, III: 22, IV: 30, V: 25 };

/** L5 の関節突起間部のくびれを通る 2 枚の面 (deform.ts の parsDefect と同じ所)。下側が椎弓 */
const pars = (drop: number): CutPlane[] => [
  { n: [-0.5, -1, -0.4], k: 4.34 + drop },
  { n: [0.5, -1, -0.4], k: 4.34 + drop },
  { n: [0, 0, -1], k: 24 },
];
/** 椎弓根の高さで、椎弓と関節突起の全体を椎体から分ける面 (L5) */
const PEDICLE: CutPlane = { n: [0, 0, -1], k: 21.5 };
/** 左右の関節突起の範囲 */
const facets = (sign: 1 | -1, below: number, from: number): CutPlane[] => [{ n: [sign, 0, 0], k: 9 }, { n: [0, 0, -1], k: from }, { n: [0, -1, 0], k: below }];

/** L5 の椎体の前後の長さ (mm)。すべり率を動く量に直す */
const DEPTH = 38.4;

export function wiltseFractures(type: WiltseType): FractureSpec[] {
  const tint = WILTSE_TINT;
  const slip = (WILTSE_SLIP[type] / 100) * DEPTH;
  const rest: FragmentSpec = { planes: [] };
  const L5 = (...fragments: FragmentSpec[]): FractureSpec => ({ bone: "L5", fragments: [...fragments, rest] });
  const back: Local = [0, 0, -slip];
  switch (type) {
    case "I":
      // 仙骨の上関節突起と L5 の下関節突起が小さく、引っ掛かりにならない。椎弓は椎体と一緒に前へ動く
      return [
        L5(...([1, -1] as const).map((s): FragmentSpec => ({ planes: facets(s, 13, 27), removed: true })), ...([1, -1] as const).map((s): FragmentSpec => ({ planes: facets(s, 1, 27), tint }))),
        { bone: "sacrum", frame: "L5", fragments: [...([1, -1] as const).map((s): FragmentSpec => ({ planes: [{ n: [s, 0, 0], k: 9 }, { n: [-s, 0, 0], k: -31 }, { n: [0, 0, -1], k: 23 }, { n: [0, 1, 0], k: -19 }], removed: true })), rest] },
      ];
    case "IIA":
      return [L5({ planes: pars(1.8), tint, shift: back }, { planes: pars(0), removed: true })];
    case "IIB": {
      // 間部を挟んで椎弓が後ろに残り、あいだが延びてつながる
      return [L5({ planes: pars(4), shift: back }, ...[1, -2, -5].map((drop, i): FragmentSpec => ({ planes: pars(drop), tint, shift: [0, 0, -slip * (0.75 - 0.25 * i)] })))];
    }
    case "III":
      return [
        { bone: "L4", fragments: [...([1, -1] as const).map((s): FragmentSpec => ({ planes: facets(s, 8, 28), tint })), rest] },
        L5(...([1, -1] as const).map((s): FragmentSpec => ({ planes: [{ n: [s, 0, 0], k: 9 }, { n: [0, 0, -1], k: 29 }, { n: [0, 1, 0], k: 6 }], tint }))),
      ];
    case "IV":
      return [L5({ planes: [PEDICLE], tint, shift: [0, -1, -slip] })];
    case "V":
      return [L5(...([1, -1] as const).map((s): FragmentSpec => ({ planes: [{ n: [s, 0, 0], k: 6 }, { n: [0, 0, 1], k: -36 }, { n: [0, 0, -1], k: 10 }, { n: [0, 1, 0], k: -6 }], tint: "#b5463c" })))];
  }
}

export function wiltseScene(type?: WiltseType): SceneSpec {
  const base: SceneSpec = { soft: { cord: false } };
  if (!type) return base;
  const joint = type === "III" ? "L4" : "L5";
  return { ...base, pose: mergePoses(spondylolisthesis(joint, WILTSE_SLIP[type]), discHeight(joint, type === "IV" ? -0.1 : -0.35)), soft: { cord: false, degenerated: type === "IV" ? [] : [joint] }, showResected: false, fractures: wiltseFractures(type) };
}
